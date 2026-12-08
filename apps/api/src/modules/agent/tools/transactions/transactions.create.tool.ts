/**
 * @file apps/api/src/modules/agent/tools/transactions.create.tool.ts
 * @description Single transaction creation tool definition for FinAI agent.
 * @module @fin-ai/api/agent/tools/transactions-create
 */

import { defineTool } from "../../tool-factory";
import type { AccountsService } from "@/modules/accounts/accounts.service";
import type { CategoriesService } from "@/modules/categories/categories.service";
import type { TransactionsService } from "@/modules/transactions/transactions.service";
import { formatINR } from "@fin-ai/finance-engine";
import {
  AgentCardType,
  AgentToolName,
  ConfirmationRowLabel,
  ToolAccessLevel,
  ToolConfirmationType,
  ToolInvalidationTag,
} from "@fin-ai/shared-types";
import { AGENT_TOOL_DESCRIPTIONS, AGENT_TOOL_LABELS, AGENT_TOOL_TITLES } from "@fin-ai/ai-engine";
import { resolveDefaultAccount } from "@/modules/accounts/accounts-preferences.util";
import { agentCreateTransactionSchema } from "../../transactions.agent-schemas";
import { checkTransactionRefs, resolveTransactionRefs } from "../../entity-reference";
import { resolveAgentTransactionDate } from "../../date-expression";
import { dateLabel } from "./transactions.date-label";
import { TOOL_MESSAGES } from "../tool-messages.constants";

export function createTransactionCreateTool(
  transactionsService: TransactionsService,
  accountsService: AccountsService,
  categoriesService: CategoriesService,
) {
  return defineTool({
    name: AgentToolName.TRANSACTIONS_CREATE,
    description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.TRANSACTIONS_CREATE],
    access: ToolAccessLevel.WRITE,
    confirmation: ToolConfirmationType.REQUIRED,
    label: AGENT_TOOL_LABELS[AgentToolName.TRANSACTIONS_CREATE],
    invalidates: [
      ToolInvalidationTag.TRANSACTIONS,
      ToolInvalidationTag.ACCOUNTS,
      ToolInvalidationTag.ANALYTICS,
      ToolInvalidationTag.BUDGETS,
    ],
    schema: agentCreateTransactionSchema,
    validate: async (input, ctx) => {
      const check = await checkTransactionRefs(
        accountsService,
        categoriesService,
        ctx.userId,
        input,
      );
      const warnings = check.warnings.map((w) => ({ field: w.field, message: w.message }));
      const resolvedDate = resolveAgentTransactionDate({
        date: input.date,
        dateExpression: input.dateExpression,
      }).slice(0, 10);
      const existing = await transactionsService.findAll(
        ctx.userId,
        {
          dateFrom: resolvedDate,
          dateTo: resolvedDate,
          page: 1,
          pageSize: 20,
          sortOrder: "desc",
        },
        ctx.workspaceId,
        ctx.memberUserIds,
      );
      const isDuplicate = existing.items.some(
        (tx) =>
          Math.abs(Math.abs(tx.amount) - Math.abs(input.amount)) < 0.01 &&
          (!input.notes ||
            !tx.notes ||
            tx.notes.trim().toLowerCase() === input.notes.trim().toLowerCase()),
      );
      if (isDuplicate) {
        warnings.push({
          field: "amount",
          message: `Possible duplicate: a transaction for ${formatINR(Math.abs(input.amount))} already exists on ${resolvedDate}.`,
        });
      }
      return warnings;
    },
    resolveInput: async (input, ctx) => {
      if (!input.account && !input.accountId) {
        const accounts = await accountsService.findAll(ctx.userId);
        const defaultAccount = resolveDefaultAccount(accounts);
        if (defaultAccount) {
          return {
            ...input,
            accountId: defaultAccount.id,
            account: defaultAccount.name,
          };
        }
      }
      return input;
    },
    execute: async (input, ctx) => {
      const refs = await resolveTransactionRefs(
        accountsService,
        categoriesService,
        ctx.userId,
        input,
        { autoCreateCategory: true },
      );
      return transactionsService.create(
        ctx.userId,
        {
          ...refs,
          amount: input.amount,
          date: resolveAgentTransactionDate({
            date: input.date,
            dateExpression: input.dateExpression,
          }),
          notes: input.notes ?? null,
          type: input.type,
        },
        ctx.workspaceId,
      );
    },
    serialize: (output) => {
      const tx = output as {
        id: string;
        type: string;
        amount: number;
        category?: { name: string };
        account?: { name: string };
      };
      return {
        id: tx.id,
        type: tx.type,
        amount: tx.amount,
        category: tx.category?.name,
        account: tx.account?.name,
      };
    },
    describe: (input) => {
      const rows: [string, string][] = [
        [ConfirmationRowLabel.TYPE, input.type],
        [ConfirmationRowLabel.AMOUNT, formatINR(input.amount)],
        [ConfirmationRowLabel.DATE, dateLabel(input)],
        [
          ConfirmationRowLabel.ACCOUNT,
          input.account ?? input.accountId ?? ConfirmationRowLabel.UNRESOLVED,
        ],
        [
          ConfirmationRowLabel.CATEGORY,
          input.category ?? input.categoryId ?? ConfirmationRowLabel.UNRESOLVED,
        ],
      ];
      if (input.toAccount ?? input.toAccountId) {
        rows.push([ConfirmationRowLabel.TO_ACCOUNT, input.toAccount ?? input.toAccountId ?? ""]);
      }
      if (input.notes) rows.push([ConfirmationRowLabel.NOTES, input.notes]);
      return {
        type: AgentCardType.CONFIRMATION,
        title: AGENT_TOOL_TITLES[AgentToolName.TRANSACTIONS_CREATE],
        rows,
      };
    },
    summarize: (output) => {
      const tx = output as { amount: number; type: string };
      return TOOL_MESSAGES.TRANSACTIONS.CREATED(tx.type.toLowerCase(), formatINR(tx.amount));
    },
  });
}
