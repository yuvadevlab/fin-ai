import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { calculateCashFlow, calculateNetWorth, calculateSavingsRate } from "@fin-ai/finance-engine";
import { AnalyticsRepository } from "../repositories";

/**
 * Computes dashboard KPIs: net worth, monthly cash flow, savings rate,
 * and month-over-month comparisons.
 */
@Injectable()
export class DashboardStatsService {
  private readonly logger = new Logger(DashboardStatsService.name);
  constructor(private repo: AnalyticsRepository) {}

  async getDashboard(userId: string, workspaceId?: string, memberUserIds?: string[]) {
    this.logger.info(`[getDashboard] Computing dashboard KPIs for user ${userId.slice(0, 8)}`);
    const userIds = await this.repo.resolveTargetIds(userId, workspaceId, memberUserIds);
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const [accounts, allTxns, lastMonthTxns, goals, investments] = await Promise.all([
      this.repo.getAccountBalances(userIds),
      this.repo.getTransactionsInRange(userIds, startOfMonth),
      this.repo.getTransactionsInRange(userIds, startOfLastMonth, endOfLastMonth),
      this.repo.getGoalCount(userIds),
      this.repo.getInvestmentValues(userIds),
    ]);

    const toEngineFormat = (txns: { amount: number; date: Date; type: string }[]) =>
      txns.map((t) => ({ amount: t.amount, date: t.date.toISOString(), type: t.type as never }));

    const currentCashFlow = calculateCashFlow(toEngineFormat(allTxns), 1);
    const lastMonthCashFlowData = calculateCashFlow(
      toEngineFormat(lastMonthTxns),
      1,
      endOfLastMonth,
    );

    const thisMonth = currentCashFlow[0] ?? { income: 0, expense: 0 };
    const lastMonth = lastMonthCashFlowData[0] ?? { income: 0, expense: 0 };

    const netWorth = calculateNetWorth(
      accounts.map((a) => a.balance),
      investments.map((i) => i.currentValue),
    );
    const savingsRate = calculateSavingsRate(thisMonth.income, thisMonth.expense);

    this.logger.info(
      `[getDashboard] Dashboard computed: netWorth=${netWorth}, income=${thisMonth.income}, expenses=${thisMonth.expense}, savingsRate=${savingsRate}`,
    );
    return {
      netWorth,
      monthlyIncome: thisMonth.income,
      monthlyExpenses: thisMonth.expense,
      netCashFlow: thisMonth.income - thisMonth.expense,
      savingsRate,
      lastMonthIncome: lastMonth.income,
      lastMonthExpenses: lastMonth.expense,
      accountCount: accounts.length,
      goalCount: goals.length,
    };
  }

  async getMonthlyAnalytics(
    userId: string,
    months = 6,
    workspaceId?: string,
    memberUserIds?: string[],
  ) {
    this.logger.info(
      `[getMonthlyAnalytics] Computing ${months}-month cash flow for user ${userId.slice(0, 8)}`,
    );
    const userIds = await this.repo.resolveTargetIds(userId, workspaceId, memberUserIds);
    const txns = await this.repo.getTransactionsInRange(
      userIds,
      new Date(new Date().getFullYear(), new Date().getMonth() - (months - 1), 1),
    );
    const normalized = txns.map((t) => ({
      amount: t.amount,
      date: t.date.toISOString(),
      type: t.type as never,
    }));
    return calculateCashFlow(normalized, months);
  }

  async getSavingsTrend(
    userId: string,
    months = 6,
    workspaceId?: string,
    memberUserIds?: string[],
  ) {
    this.logger.info(
      `[getSavingsTrend] Computing ${months}-month savings trend for user ${userId.slice(0, 8)}`,
    );
    const cashFlow = await this.getMonthlyAnalytics(userId, months, workspaceId, memberUserIds);
    return cashFlow.map((m) => ({ month: m.month, value: Math.max(0, m.income - m.expense) }));
  }
}
