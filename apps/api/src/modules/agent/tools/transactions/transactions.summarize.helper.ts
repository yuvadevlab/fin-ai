/**
 * @file apps/api/src/modules/agent/tools/transactions/transactions.summarize.helper.ts
 * @description Server-side `lastN` transaction aggregation helper for `transactions.summarize`.
 */

import type { TransactionsService } from "@/modules/transactions/transactions.service";
import type { TransactionType } from "@fin-ai/shared-types";

/** Fetches up to `lastN` transactions and aggregates totals by category or type. */
export async function summarizeLastNTransactions(
  transactionsService: TransactionsService,
  params: {
    userId: string;
    workspaceId?: string;
    memberUserIds?: string[];
    dateFrom?: string;
    dateTo?: string;
    category?: string;
    account?: string;
    type?: TransactionType;
    groupBy: "category" | "type";
    lastN: number;
  },
) {
  const batchSize = Math.min(100, params.lastN);
  const allItems: Array<{
    amount: number;
    type: string;
    category?: { name: string } | null;
  }> = [];
  let page = 1;
  while (allItems.length < params.lastN) {
    const res = await transactionsService.findAll(
      params.userId,
      {
        ...(params.dateFrom && { dateFrom: params.dateFrom }),
        ...(params.dateTo && { dateTo: params.dateTo }),
        ...(params.category && { category: params.category }),
        ...(params.account && { account: params.account }),
        ...(params.type && { type: params.type }),
        page,
        pageSize: batchSize,
        sortOrder: "desc",
      },
      params.workspaceId,
      params.memberUserIds,
    );
    allItems.push(...res.items);
    if (res.items.length < batchSize || allItems.length >= res.total) break;
    page++;
  }
  const buckets = new Map<string, number>();
  for (const tx of allItems.slice(0, params.lastN)) {
    const key = params.groupBy === "type" ? tx.type : (tx.category?.name ?? "Uncategorized");
    buckets.set(key, (buckets.get(key) ?? 0) + Math.abs(tx.amount));
  }
  return Array.from(buckets.entries())
    .map(([key, total]) => ({ key, total }))
    .sort((a, b) => b.total - a.total);
}
