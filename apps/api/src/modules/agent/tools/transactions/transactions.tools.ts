import { z } from "zod";
import { defineTool } from "../../tool-factory";
import type { TransactionsService } from "@/modules/transactions/transactions.service";
import type { TransactionFilterInput } from "@fin-ai/validation";
import { formatINR } from "@fin-ai/finance-engine";
import {
  AGENT_TOOL_LIMITS,
  AgentToolName,
  ToolAccessLevel,
  ToolConfirmationType,
  TransactionType,
} from "@fin-ai/shared-types";
import { AGENT_TOOL_DESCRIPTIONS, AGENT_TOOL_LABELS } from "@fin-ai/ai-engine";
import { TOOL_MESSAGES } from "../tool-messages.constants";
import { summarizeLastNTransactions } from "./transactions.summarize.helper";

const flexibleDateSchema = z
  .string()
  .refine(
    (val) => !isNaN(Date.parse(val)),
    "Invalid date format. Expected YYYY-MM-DD or ISO 8601 datetime",
  );

/**
 * Read tools over the existing TransactionsService (writes live in
 * transactions.write.tools). The list tool serializes to compact flat rows
 * (category/account names instead of nested objects) because verbose JSON
 * wastes the local model's small context window.
 */
export function createTransactionsTools(transactionsService: TransactionsService) {
  return [
    defineTool({
      name: AgentToolName.TRANSACTIONS_LIST,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.TRANSACTIONS_LIST],
      access: ToolAccessLevel.READ,
      confirmation: ToolConfirmationType.NONE,
      label: AGENT_TOOL_LABELS[AgentToolName.TRANSACTIONS_LIST],
      schema: z.object({
        dateFrom: flexibleDateSchema.optional(),
        dateTo: flexibleDateSchema.optional(),
        category: z.string().optional(),
        account: z.string().optional(),
        type: z.nativeEnum(TransactionType).optional(),
        search: z.string().max(200).optional(),
        page: z.number().int().positive().default(1),
        pageSize: z.number().int().positive().default(AGENT_TOOL_LIMITS.DEFAULT_PAGE_SIZE),
      }),
      execute: async (input, ctx) => {
        const clampedPageSize = Math.min(input.pageSize, AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE);
        const filter: TransactionFilterInput = {
          ...(input.dateFrom && { dateFrom: input.dateFrom }),
          ...(input.dateTo && { dateTo: input.dateTo }),
          ...(input.category && { category: input.category }),
          ...(input.account && { account: input.account }),
          ...(input.type && { type: input.type }),
          ...(input.search && { search: input.search }),
          page: input.page,
          pageSize: clampedPageSize,
          sortOrder: "desc",
        };
        const result = await transactionsService.findAll(
          ctx.userId,
          filter,
          ctx.workspaceId,
          ctx.memberUserIds,
        );
        return {
          ...result,
          page: input.page,
          pageSize: clampedPageSize,
          wasClamped: input.pageSize > AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE,
        };
      },
      serialize: (output) => {
        const { items, total, page, pageSize, wasClamped } = output as {
          items: {
            id: string;
            date: string;
            type: string;
            amount: number;
            category?: { name: string };
            account?: { name: string };
            notes?: string | null;
          }[];
          total: number;
          page: number;
          pageSize: number;
          wasClamped?: boolean;
        };
        const hasMore = page * pageSize < total;
        const truncated = Boolean(wasClamped || hasMore);
        return {
          total,
          returned: items.length,
          page,
          pageSize,
          hasMore,
          truncated,
          ...(truncated && {
            notice: `Showing ${items.length} of ${total} matching transactions (page ${page}, pageSize ${pageSize}). Use transactions.summarize for full aggregates or paginate with page=${page + 1}.`,
          }),
          transactions: items.map((t) => ({
            id: t.id,
            date: t.date,
            type: t.type,
            amount: t.amount,
            category: t.category?.name ?? "Uncategorized",
            account: t.account?.name ?? "Unknown",
            notes: t.notes,
          })),
        };
      },
      summarize: (output) => {
        const { total } = output as { total: number };
        return TOOL_MESSAGES.TRANSACTIONS.LISTED(total);
      },
    }),
    defineTool({
      name: AgentToolName.TRANSACTIONS_SUMMARIZE,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.TRANSACTIONS_SUMMARIZE],
      access: ToolAccessLevel.READ,
      confirmation: ToolConfirmationType.NONE,
      label: AGENT_TOOL_LABELS[AgentToolName.TRANSACTIONS_SUMMARIZE],
      schema: z.object({
        dateFrom: flexibleDateSchema.optional(),
        dateTo: flexibleDateSchema.optional(),
        groupBy: z.enum(["category", "type"]).default("category"),
        type: z.nativeEnum(TransactionType).optional(),
        category: z.string().optional(),
        account: z.string().optional(),
        lastN: z.number().int().positive().max(500).optional(),
      }),
      execute: async (input, ctx) => {
        if (input.lastN) {
          return summarizeLastNTransactions(transactionsService, {
            userId: ctx.userId,
            workspaceId: ctx.workspaceId,
            memberUserIds: ctx.memberUserIds,
            dateFrom: input.dateFrom,
            dateTo: input.dateTo,
            category: input.category,
            account: input.account,
            type: input.type,
            groupBy: input.groupBy,
            lastN: input.lastN,
          });
        }
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const endOfMonth = new Date(
          now.getFullYear(),
          now.getMonth() + 1,
          0,
          23,
          59,
          59,
          999,
        ).toISOString();
        return transactionsService.summarize(
          ctx.userId,
          {
            dateFrom: input.dateFrom ?? startOfMonth,
            dateTo: input.dateTo ?? endOfMonth,
            groupBy: input.groupBy,
            ...(input.type && { type: input.type }),
          },
          ctx.workspaceId,
          ctx.memberUserIds,
        );
      },
      summarize: (output) => {
        const groups = output as { key: string; total: number }[];
        const top = groups.slice(0, 3).map((g) => `${g.key}: ${formatINR(g.total)}`);
        return `Summarized ${groups.length} group(s). Top: ${top.join(", ")}`;
      },
    }),
    defineTool({
      name: AgentToolName.TRANSACTIONS_EXPORT,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.TRANSACTIONS_EXPORT],
      access: ToolAccessLevel.READ,
      confirmation: ToolConfirmationType.NONE,
      label: AGENT_TOOL_LABELS[AgentToolName.TRANSACTIONS_EXPORT],
      schema: z.object({
        dateFrom: flexibleDateSchema.optional(),
        dateTo: flexibleDateSchema.optional(),
        category: z.string().optional(),
        type: z.nativeEnum(TransactionType).optional(),
        format: z.enum(["csv", "json"]).default("csv"),
      }),
      execute: async (input, ctx) => {
        const filter: TransactionFilterInput = {
          ...(input.dateFrom && { dateFrom: input.dateFrom }),
          ...(input.dateTo && { dateTo: input.dateTo }),
          ...(input.category && { category: input.category }),
          ...(input.type && { type: input.type }),
          pageSize: 200,
          page: 1,
          sortOrder: "desc",
        };
        const res = await transactionsService.findAll(
          ctx.userId,
          filter,
          ctx.workspaceId,
          ctx.memberUserIds,
        );
        const rows = res.items.map((t) => ({
          date: t.date,
          type: t.type,
          amount: t.amount,
          category: t.category?.name ?? "Uncategorized",
          account: t.account?.name ?? "Unknown",
          notes: t.notes ?? "",
        }));

        if (input.format === "csv") {
          const header = "Date,Type,Amount,Category,Account,Notes";
          const csvLines = rows.map((r) =>
            [
              r.date,
              r.type,
              r.amount,
              `"${r.category.replace(/"/g, '""')}"`,
              `"${r.account.replace(/"/g, '""')}"`,
              `"${r.notes.replace(/"/g, '""')}"`,
            ].join(","),
          );
          return { format: "csv", total: rows.length, data: [header, ...csvLines].join("\n") };
        }
        return { format: "json", total: rows.length, transactions: rows };
      },
      summarize: (output) => {
        const { total, format } = output as { total: number; format: string };
        return `Exported ${total} transaction(s) in ${format.toUpperCase()} format`;
      },
    }),
  ];
}
