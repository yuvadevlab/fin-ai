import type { AccountsService } from "@/modules/accounts/accounts.service";
import { resolveDefaultAccount } from "@/modules/accounts/accounts-preferences.util";
import type { TransactionsService } from "@/modules/transactions/transactions.service";
import { resolveAgentTransactionDate } from "../../date-expression";
import { splitRef, bestEntityMatches } from "../../utils/entity-match.utils";

interface DuplicateCandidate {
  amount: number;
  date: Date | string;
  accountId?: string | null;
  notes?: string | null;
}

interface ProposedTransaction {
  amount?: number;
  date?: string;
  dateExpression?: string;
  account?: string;
  accountId?: string;
  notes?: string | null;
}

/** Checks same-day transactions using amount, resolved account, and exact normalized notes. */
export async function findPossibleTransactionDuplicate(params: {
  transactionsService: Pick<TransactionsService, "findAll">;
  accountsService: Pick<AccountsService, "findAll">;
  userId: string;
  workspaceId?: string;
  memberUserIds?: string[];
  input: ProposedTransaction;
}): Promise<{ isDuplicate: boolean; resolvedDate: string }> {
  const { transactionsService, accountsService, userId, workspaceId, memberUserIds, input } =
    params;
  const resolvedDate = resolveAgentTransactionDate({
    date: input.date,
    dateExpression: input.dateExpression,
  }).slice(0, 10);
  if (typeof input.amount !== "number" || !Number.isFinite(input.amount)) {
    return { isDuplicate: false, resolvedDate };
  }
  const accounts = await accountsService.findAll(userId);
  const accountRef =
    splitRef(input.account) ?? (input.accountId ? { id: input.accountId } : undefined);
  const matches = accountRef?.id
    ? accounts.filter((account) => account.id === accountRef.id)
    : accountRef?.name
      ? bestEntityMatches(accounts, accountRef.name)
      : [];
  const accountId =
    matches.length === 1
      ? matches[0]?.id
      : !accountRef
        ? resolveDefaultAccount(accounts)?.id
        : undefined;
  const existing = await transactionsService.findAll(
    userId,
    {
      dateFrom: resolvedDate,
      dateTo: resolvedDate,
      page: 1,
      pageSize: 100,
      sortOrder: "desc",
      ...(accountId ? { account: accountId } : {}),
    },
    workspaceId,
    memberUserIds,
  );
  const isDuplicate = existing.items.some((transaction) =>
    matchesTransaction(transaction, {
      amount: input.amount,
      date: resolvedDate,
      accountId,
      notes: input.notes,
    }),
  );
  return { isDuplicate, resolvedDate };
}

/** Compares the fields that distinguish a duplicate from a recurring transaction. */
export function matchesTransaction(
  existing: DuplicateCandidate,
  proposed: DuplicateCandidate,
): boolean {
  const existingDate =
    existing.date instanceof Date
      ? existing.date.toISOString().slice(0, 10)
      : existing.date.slice(0, 10);
  const proposedDate =
    proposed.date instanceof Date
      ? proposed.date.toISOString().slice(0, 10)
      : proposed.date.slice(0, 10);
  const sameAccount = !proposed.accountId || existing.accountId === proposed.accountId;
  const normalizeNotes = (notes?: string | null) => (notes ?? "").trim().toLowerCase();
  return (
    existingDate === proposedDate &&
    Math.abs(Math.abs(existing.amount) - Math.abs(proposed.amount)) < 0.01 &&
    sameAccount &&
    normalizeNotes(existing.notes) === normalizeNotes(proposed.notes)
  );
}
