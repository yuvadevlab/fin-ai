import type { HealthMetricKey } from "./health.types";

export const HEALTH_RATINGS = {
  STRONG_FOUNDATION: "Strong foundation",
  BUILDING_STABILITY: "Building stability",
  NEEDS_A_PLAN: "Needs a plan",
  NEEDS_ATTENTION: "Needs attention",
} as const;

export const HEALTH_METRIC_LABELS: Record<HealthMetricKey, string> = {
  freeCash: "Monthly free cash",
  savingsRate: "Savings rate",
  emergencyRunway: "Emergency runway",
  debtPressure: "Debt pressure",
  budgetControl: "Budget control",
  goalProgress: "Goal progress",
  investmentDiversification: "Portfolio diversification",
};

export const HEALTH_METRIC_WEIGHTS: Record<HealthMetricKey, number> = {
  freeCash: 0.18,
  savingsRate: 0.18,
  emergencyRunway: 0.24,
  debtPressure: 0.2,
  budgetControl: 0.1,
  goalProgress: 0.05,
  investmentDiversification: 0.05,
};

export const HEALTH_TARGETS = {
  FREE_CASH_RATE: 0.2,
  SAVINGS_RATE: 20,
  EMERGENCY_RUNWAY_MONTHS: 6,
  DEBT_PRESSURE_RATE: 30,
  BUDGET_CONTROL_RATE: 90,
  GOAL_PROGRESS_RATE: 70,
  INVESTMENT_DIVERSIFICATION_SCORE: 60,
} as const;

export interface HealthConfig {
  weights: Record<HealthMetricKey, number>;
  targets: {
    freeCashRate: number;
    savingsRate: number;
    emergencyRunwayMonths: number;
    debtPressureRate: number;
    budgetControlRate: number;
    goalProgressRate: number;
    investmentDiversificationScore: number;
  };
  riskCaps: {
    minEmergencyMonths: number;
    emergencyCapScore: number;
    maxDebtPressureRate: number;
    debtCapScore: number;
    negativeFreeCashCapScore: number;
  };
}

export const DEFAULT_HEALTH_CONFIG: HealthConfig = {
  weights: HEALTH_METRIC_WEIGHTS,
  targets: {
    freeCashRate: HEALTH_TARGETS.FREE_CASH_RATE,
    savingsRate: HEALTH_TARGETS.SAVINGS_RATE,
    emergencyRunwayMonths: HEALTH_TARGETS.EMERGENCY_RUNWAY_MONTHS,
    debtPressureRate: HEALTH_TARGETS.DEBT_PRESSURE_RATE,
    budgetControlRate: HEALTH_TARGETS.BUDGET_CONTROL_RATE,
    goalProgressRate: HEALTH_TARGETS.GOAL_PROGRESS_RATE,
    investmentDiversificationScore: HEALTH_TARGETS.INVESTMENT_DIVERSIFICATION_SCORE,
  },
  riskCaps: {
    minEmergencyMonths: 1,
    emergencyCapScore: 59,
    maxDebtPressureRate: 50,
    debtCapScore: 59,
    negativeFreeCashCapScore: 49,
  },
};
