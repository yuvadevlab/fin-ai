/**
 * @file apps/api/src/modules/ai/context-builder.service.ts
 * @description Builds a comprehensive text snapshot of the user's financial life for the LLM's system prompt.
 * @module @fin-ai/api/ai/context-builder
 */

import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { TransactionType } from "@fin-ai/shared-types";
import { formatFinanceContextMarkdown } from "./context-formatters";
import { resolveUserScope } from "@/common/utils/workspace.util";
import {
  getDefaultAccountId,
  resolveDefaultAccountId,
} from "@/modules/accounts/accounts-preferences.util";

@Injectable()
export class ContextBuilderService {
  private readonly logger = new Logger(ContextBuilderService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Assembles the full financial snapshot for a user or shared workspace.
   */
  async buildFinanceContext(
    userId: string,
    workspaceId?: string,
    memberUserIds?: string[],
    options?: { maxRecentTxns?: number },
  ): Promise<string> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const userScope = resolveUserScope(userId, memberUserIds);
    const maxRecentTxns = options?.maxRecentTxns ?? 30;

    const [
      rawAccounts,
      defaultAccountId,
      monthTxns,
      recentTxns,
      budgets,
      goals,
      investments,
      categories,
    ] = await Promise.all([
      this.prisma.client.account.findMany({
        where: { userId: userScope, isActive: true },
        select: { id: true, name: true, type: true, balance: true, currency: true },
      }),
      getDefaultAccountId(this.prisma, userId),
      this.prisma.client.transaction.findMany({
        where: { userId: userScope, date: { gte: startOfMonth } },
        include: { category: { select: { name: true, group: true } } },
      }),
      this.prisma.client.transaction.findMany({
        where: { userId: userScope },
        include: { category: { select: { name: true, group: true } } },
        orderBy: { date: "desc" },
        take: maxRecentTxns,
      }),
      this.prisma.client.budget.findMany({
        where: { userId: userScope },
        include: { category: { select: { name: true } } },
      }),
      this.prisma.client.goal.findMany({
        where: { userId: userScope },
        orderBy: { deadline: "asc" },
      }),
      this.prisma.client.investment.findMany({
        where: { userId: userScope },
      }),
      this.prisma.client.category.findMany({
        where: { userId: userScope },
        select: { name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    const resolvedDefaultId = resolveDefaultAccountId(rawAccounts, defaultAccountId);
    const accounts = rawAccounts.map((a) => ({ ...a, isDefault: a.id === resolvedDefaultId }));

    const netWorth = accounts.reduce((acc, a) => acc + a.balance, 0);

    let monthIncome = 0;
    let monthExpenses = 0;
    const monthCategorySpend: Record<string, number> = {};

    monthTxns.forEach((t) => {
      if (t.type === TransactionType.INCOME) {
        monthIncome += t.amount;
      } else if (t.type === TransactionType.EXPENSE) {
        monthExpenses += t.amount;
        const cat = t.category?.name ?? "Uncategorized";
        monthCategorySpend[cat] = (monthCategorySpend[cat] ?? 0) + t.amount;
      }
    });

    const monthSavings = monthIncome - monthExpenses;
    const savingsRate = monthIncome > 0 ? Math.round((monthSavings / monthIncome) * 100) : 0;

    const topCategories = Object.entries(monthCategorySpend)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const portfolioValue = investments.reduce((acc, i) => acc + i.currentValue, 0);
    const totalInvested = investments.reduce((acc, i) => acc + i.investedAmount, 0);
    const unrealizedGain = portfolioValue - totalInvested;
    const portfolioReturnPct =
      totalInvested > 0 ? Math.round((unrealizedGain / totalInvested) * 100) : 0;

    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate(),
    ).padStart(2, "0")}`;

    const defaultAcc = rawAccounts.find((a) => a.id === defaultAccountId) ?? rawAccounts[0];
    const preferredCurrency = defaultAcc?.currency || "INR";

    const snapshot = formatFinanceContextMarkdown({
      todayStr,
      netWorth,
      monthIncome,
      monthExpenses,
      monthSavings,
      savingsRate,
      portfolioValue,
      totalInvested,
      unrealizedGain,
      portfolioReturnPct,
      accounts,
      topCategories,
      categories,
      budgets,
      monthCategorySpend,
      goals,
      investments,
      recentTxns,
      maxRecentTxns,
    });

    this.logger.info(
      `Built finance context for user ${userId.slice(0, 8)}: ${accounts.length} accounts, ${monthTxns.length} monthly txns, ${budgets.length} budgets, ${goals.length} goals, ${investments.length} investments — ${snapshot.length} chars`,
    );
    return `User Preferred Currency: ${preferredCurrency} (Always format all monetary amounts in ${preferredCurrency}; never default to $ or USD unless the configured currency is USD.)\n\n${snapshot}`;
  }
}
