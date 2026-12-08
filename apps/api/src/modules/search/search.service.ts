import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { Prisma } from "@fin-ai/database";
import { FINAI_LIMITS } from "@fin-ai/shared-types";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { buildWorkspaceScope } from "@/common/utils/workspace.util";

/**
 * Flattened search results across all user-facing entities.
 *
 * Used by the legacy `/search` endpoint and the agent's `search.everything`
 * tool. The agent uses these results to resolve vague references ("that
 * swiggy transaction", "my HDFC account") into exact IDs.
 */
export interface SearchResults {
  transactions: {
    id: string;
    amount: number;
    date: string;
    notes: string | null;
    type: string;
    categoryName: string;
    accountName: string;
  }[];
  accounts: {
    id: string;
    name: string;
    type: string;
    balance: number;
  }[];
  goals: {
    id: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
  }[];
  totals?: {
    transactions: number;
    accounts: number;
    goals: number;
  };
}

/** Per-entity pagination used by the agent search tool. */
export interface SearchPagination {
  page: number;
  pageSize: number;
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);
  constructor(private prisma: PrismaService) {}

  async search(
    userId: string,
    q: string,
    workspaceId?: string,
    memberUserIds?: string[],
    pagination?: SearchPagination,
  ): Promise<SearchResults> {
    this.logger.info(
      `[search] Searching for user ${userId.slice(0, 8)}, query: "${q?.slice(0, 50)}"`,
    );
    if (!q || q.trim().length < 2) {
      this.logger.info("[search] Query too short (< 2 chars) — returning empty results");
      return {
        transactions: [],
        accounts: [],
        goals: [],
        ...(pagination && { totals: { transactions: 0, accounts: 0, goals: 0 } }),
      };
    }

    const query = q.trim();
    const scope = buildWorkspaceScope(userId, workspaceId, memberUserIds);

    const transactionWhere = {
      ...scope,
      OR: [
        { notes: { contains: query, mode: Prisma.QueryMode.insensitive } },
        { category: { name: { contains: query, mode: Prisma.QueryMode.insensitive } } },
        { account: { name: { contains: query, mode: Prisma.QueryMode.insensitive } } },
      ],
    };
    const accountWhere = {
      ...scope,
      isActive: true,
      name: { contains: query, mode: Prisma.QueryMode.insensitive },
    };
    const goalWhere = {
      ...scope,
      name: { contains: query, mode: Prisma.QueryMode.insensitive },
    };
    const pageArgs = pagination
      ? {
          skip: (pagination.page - 1) * pagination.pageSize,
          take: pagination.pageSize,
        }
      : undefined;

    const [transactions, accounts, goals, totals] = await Promise.all([
      // Search transactions by notes, category name, or account name
      this.prisma.client.transaction.findMany({
        where: transactionWhere,
        include: {
          category: { select: { name: true } },
          account: { select: { name: true } },
        },
        orderBy: [{ date: "desc" }, { id: "asc" }],
        skip: pageArgs?.skip ?? 0,
        take: pageArgs?.take ?? FINAI_LIMITS.SEARCH_TRANSACTIONS_LIMIT_COUNT,
      }),

      // Search accounts by name
      this.prisma.client.account.findMany({
        where: accountWhere,
        select: { id: true, name: true, type: true, balance: true },
        orderBy: { name: "asc" },
        skip: pageArgs?.skip ?? 0,
        take: pageArgs?.take ?? FINAI_LIMITS.SEARCH_ACCOUNTS_LIMIT_COUNT,
      }),

      // Search goals by name
      this.prisma.client.goal.findMany({
        where: goalWhere,
        select: { id: true, name: true, targetAmount: true, currentAmount: true },
        orderBy: { name: "asc" },
        skip: pageArgs?.skip ?? 0,
        take: pageArgs?.take ?? FINAI_LIMITS.SEARCH_GOALS_LIMIT_COUNT,
      }),
      pagination
        ? Promise.all([
            this.prisma.client.transaction.count({ where: transactionWhere }),
            this.prisma.client.account.count({ where: accountWhere }),
            this.prisma.client.goal.count({ where: goalWhere }),
          ])
        : Promise.resolve(undefined),
    ]);

    this.logger.info(
      `[search] Found ${transactions.length} transaction(s), ${accounts.length} account(s), ${goals.length} goal(s) for query "${query.slice(0, 30)}"`,
    );
    return {
      transactions: transactions.map((t) => ({
        id: t.id,
        amount: t.amount,
        date: t.date.toISOString(),
        notes: t.notes,
        type: t.type,
        categoryName: t.category?.name ?? "Uncategorized",
        accountName: t.account?.name ?? "Unknown",
      })),
      accounts,
      goals,
      ...(totals && {
        totals: {
          transactions: totals[0],
          accounts: totals[1],
          goals: totals[2],
        },
      }),
    };
  }
}
