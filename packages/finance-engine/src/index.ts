// ─── Calculations ────────────────────────────────────────────────────────────
export { calculateSavingsRate, calculateMonthlySavings } from "./calculations/savings";

export { calculateCashFlow, calculateNetCashFlow } from "./calculations/cash-flow";

export { calculateNetWorth, calculateNetWorthChange } from "./calculations/net-worth";

export {
  calculateBudgetUsage,
  calculateBudgetStatus,
  calculateBudgetRemaining,
  calculateAggregateBudget,
  type AggregateBudgetSummary,
} from "./calculations/budget";

export {
  calculateSafeToSpend,
  type SafeToSpendInput,
  type SafeToSpendResult,
} from "./calculations/safe-to-spend";

export {
  calculateGoalProgress,
  calculateGoalProjection,
  estimateGoalCompletion,
  calculateAggregateGoals,
  type AggregateGoalsSummary,
} from "./calculations/goals";

export {
  calculatePortfolioValue,
  calculateAssetAllocation,
  calculateUnrealisedPL,
} from "./calculations/investments";

export { calculateXirr, type XirrCashFlow } from "./calculations/xirr";

export {
  calculateLoanEmi,
  calculateLoanAmortization,
  simulateLoanPrepayment,
  type AmortizationRow,
  type PrepaymentSimulationResult,
} from "./calculations/loans";

export {
  calculateFinancialHealthScore,
  calculateComponentScores,
  mergeHealthConfig,
  type ComponentScore,
  type HealthInput,
} from "./calculations/health";

// ─── Formatters ──────────────────────────────────────────────────────────────
export {
  formatINR,
  formatMoney,
  formatCurrencyShort,
  parseCurrencyValue,
} from "./formatters/currency";

export { formatPercentage, formatChange } from "./formatters/percentage";

// ─── Recommendations ────────────────────────────────────────────────────────
export { generateRecommendations, type Recommendation } from "./recommendations/engine";
