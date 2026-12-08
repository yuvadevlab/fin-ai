import {
  DEFAULT_HEALTH_CONFIG,
  HEALTH_METRIC_KEYS,
  HEALTH_METRIC_LABELS,
  HEALTH_RATINGS,
  type HealthConfig,
} from "@fin-ai/shared-types";
import { debtScore, metric, scoreRatio, type ComponentScore } from "./health-helpers";

/**
 * Financial health score calculations — pure functions.
 *
 * The health score is a weighted average of component scores (0–100), each
 * comparing a real user figure against a fixed target from
 * `HEALTH_TARGETS`. Metrics whose underlying data is missing are excluded
 * and the remaining weights are renormalized, so a new user isn't punished
 * for data they haven't entered yet — but a hard "risk cap" (see
 * {@link calculateFinancialHealthScore}) still prevents a dangerous profile
 * from scoring well on averages alone.
 */

export interface HealthInput {
  /** Total income recorded for the current month (₹). */
  monthlyIncome: number;
  /** Total expenses recorded for the current month (₹). */
  monthlyExpenses: number;
  /** Percentage of income retained as savings (0–100). */
  savingsRate: number;
  /** Fraction of active budgets currently within their limit (0–1; negative = none configured). */
  budgetAdherence: number;
  /** Months of essential expenses covered by emergency savings. */
  emergencyFundMonths: number;
  /** Portfolio diversification score (0–100). */
  investmentDiversification: number;
  /** Monthly debt payments as a fraction of monthly income (0.2 = 20%). */
  debtToIncomeRatio: number;
  /** Average funding percentage across active goals (negative = none configured). */
  goalProgress: number;
}

/**
 * Score every health component from raw inputs.
 *
 * Each metric reports a 0–100 score (ratio to target, clamped), a human
 * note, and whether the data backing it actually exists. Income-derived
 * metrics (free cash, savings rate, debt) are marked UNAVAILABLE when
 * monthlyIncome is 0 — scoring them would divide by zero and would imply
 * the user has terrible finances when they simply haven't recorded income.
 * Budget/goal metrics use a negative sentinel in the input to mean "none
 * configured" and are likewise marked unavailable.
 */
export function mergeHealthConfig(override?: Partial<HealthConfig>): HealthConfig {
  return {
    weights: { ...DEFAULT_HEALTH_CONFIG.weights, ...(override?.weights ?? {}) },
    targets: { ...DEFAULT_HEALTH_CONFIG.targets, ...(override?.targets ?? {}) },
    riskCaps: { ...DEFAULT_HEALTH_CONFIG.riskCaps, ...(override?.riskCaps ?? {}) },
  };
}

export function calculateComponentScores(
  input: HealthInput,
  configOverride?: Partial<HealthConfig>,
): ComponentScore[] {
  const { targets } = mergeHealthConfig(configOverride);
  return [
    metric(
      HEALTH_METRIC_KEYS.FREE_CASH,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.FREE_CASH],
      input.monthlyIncome > 0 ? input.monthlyIncome - input.monthlyExpenses : 0,
      input.monthlyIncome * targets.freeCashRate,
      "INR",
      input.monthlyIncome > 0
        ? scoreRatio(
            (input.monthlyIncome - input.monthlyExpenses) / input.monthlyIncome,
            targets.freeCashRate,
          )
        : 0,
      input.monthlyIncome > 0
        ? "Money left after this month's expenses."
        : "Income is not tracked yet.",
      input.monthlyIncome > 0
        ? "Keep a positive monthly surplus."
        : "Add income transactions to measure cash flow.",
      input.monthlyIncome > 0,
    ),
    metric(
      HEALTH_METRIC_KEYS.SAVINGS_RATE,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.SAVINGS_RATE],
      input.savingsRate,
      targets.savingsRate,
      "%",
      scoreRatio(input.savingsRate, targets.savingsRate),
      `${Math.round(input.savingsRate)}% of income is being retained.`,
      `Automate savings until you reach ${targets.savingsRate}% of income.`,
      input.monthlyIncome > 0,
    ),
    metric(
      HEALTH_METRIC_KEYS.EMERGENCY_RUNWAY,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.EMERGENCY_RUNWAY],
      input.emergencyFundMonths,
      targets.emergencyRunwayMonths,
      "months",
      scoreRatio(input.emergencyFundMonths, targets.emergencyRunwayMonths),
      input.emergencyFundMonths > 0
        ? `Your emergency savings cover about ${input.emergencyFundMonths.toFixed(1)} months.`
        : "No emergency savings are tracked.",
      "Build one month of essential expenses first, then work toward six.",
      true,
    ),
    metric(
      HEALTH_METRIC_KEYS.DEBT_PRESSURE,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.DEBT_PRESSURE],
      input.debtToIncomeRatio * 100,
      targets.debtPressureRate,
      "% of income",
      debtScore(input.debtToIncomeRatio),
      `Debt uses about ${Math.round(input.debtToIncomeRatio * 100)}% of monthly income.`,
      "Prioritize high-interest debt before increasing discretionary investing.",
      input.monthlyIncome > 0,
    ),
    metric(
      HEALTH_METRIC_KEYS.BUDGET_CONTROL,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.BUDGET_CONTROL],
      input.budgetAdherence < 0 ? 0 : input.budgetAdherence * 100,
      targets.budgetControlRate,
      "% within limit",
      input.budgetAdherence < 0 ? 0 : input.budgetAdherence * 100,
      input.budgetAdherence < 0
        ? "No budgets are configured yet."
        : `${Math.round(input.budgetAdherence * 100)}% of budgets are within limit.`,
      "Create budgets for your largest spending categories.",
      input.budgetAdherence >= 0,
    ),
    metric(
      HEALTH_METRIC_KEYS.GOAL_PROGRESS,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.GOAL_PROGRESS],
      input.goalProgress < 0 ? 0 : input.goalProgress,
      targets.goalProgressRate,
      "% funded",
      input.goalProgress < 0 ? 0 : input.goalProgress,
      input.goalProgress < 0
        ? "No savings goals are configured yet."
        : `Your goals are ${Math.round(input.goalProgress)}% funded on average.`,
      "Set a monthly contribution for your most important goal.",
      input.goalProgress >= 0,
    ),
    metric(
      HEALTH_METRIC_KEYS.INVESTMENT_DIVERSIFICATION,
      HEALTH_METRIC_LABELS[HEALTH_METRIC_KEYS.INVESTMENT_DIVERSIFICATION],
      Math.max(0, input.investmentDiversification),
      targets.investmentDiversificationScore,
      "score",
      scoreRatio(
        Math.max(0, input.investmentDiversification),
        targets.investmentDiversificationScore,
      ),
      input.investmentDiversification > 0
        ? `Portfolio diversification score is ${Math.round(input.investmentDiversification)}/100.`
        : "No investments are tracked yet.",
      "Spread investments across equity, debt, and liquid asset classes.",
      input.investmentDiversification > 0,
    ),
  ];
}

/**
 * Compute the overall financial health score (0–100) plus per-metric
 * breakdown, rating, and narrative summary.
 *
 * Pipeline:
 *   1. Score each component ({@link calculateComponentScores}).
 *   2. Weighted average over AVAILABLE components only — the weight total
 *      is recomputed from the available set so missing data neither drags
 *      the score down nor counts as a zero.
 *   3. Apply the risk cap: even a high weighted average is clamped down if
 *      a dangerous condition exists (no emergency buffer, heavy debt, or
 *      negative free cash). Averages hide single-point failures; the cap
 *      makes sure e.g. "great saver with 3 months runway but 60% of income
 *      goes to debt" cannot present as fully healthy.
 *   4. Map the final score to a rating band and derive the narrative
 *      strengths/risks from the best/worst available components.
 */
export function calculateFinancialHealthScore(
  input: HealthInput,
  configOverride?: Partial<HealthConfig>,
): {
  score: number;
  metrics: ComponentScore[];
  rating: string;
  summary: string;
  topStrength: string;
  topRisk: string;
  nextBestAction: string;
} {
  const { weights, riskCaps } = mergeHealthConfig(configOverride);
  const components = calculateComponentScores(input, configOverride);
  // Only components backed by real data participate in the average —
  // unavailable ones (e.g. income not tracked) would otherwise read as
  // failures and unfairly depress a new user's score.
  const available = components.filter((component) => component.dataQuality === "complete");
  const weightTotal = available.reduce((sum, component) => sum + weights[component.key], 0);
  // Renormalize: dividing by the AVAILABLE weight total keeps the score on
  // the same 0–100 scale no matter how many metrics the user has data for.
  const weightedScore =
    weightTotal === 0
      ? 0
      : available.reduce((sum, component) => sum + component.score * weights[component.key], 0) /
        weightTotal;
  const emergency = components.find(
    (component) => component.key === HEALTH_METRIC_KEYS.EMERGENCY_RUNWAY,
  );
  const debt = components.find((component) => component.key === HEALTH_METRIC_KEYS.DEBT_PRESSURE);
  const freeCash = components.find((component) => component.key === HEALTH_METRIC_KEYS.FREE_CASH);
  const riskCap =
    (emergency?.current ?? 0) < riskCaps.minEmergencyMonths
      ? riskCaps.emergencyCapScore
      : (debt?.current ?? 0) > riskCaps.maxDebtPressureRate
        ? riskCaps.debtCapScore
        : (freeCash?.current ?? 0) < 0
          ? riskCaps.negativeFreeCashCapScore
          : 100;
  const score = Math.round(Math.min(weightedScore, riskCap));

  const rating =
    score >= 80
      ? HEALTH_RATINGS.STRONG_FOUNDATION
      : score >= 60
        ? HEALTH_RATINGS.BUILDING_STABILITY
        : score >= 40
          ? HEALTH_RATINGS.NEEDS_A_PLAN
          : HEALTH_RATINGS.NEEDS_ATTENTION;
  const strengths = available
    .filter((component) => component.score >= 75)
    .sort((a, b) => b.score - a.score);
  const risks = available
    .filter((component) => component.score < 60)
    .sort((a, b) => a.score - b.score);
  const topStrength =
    strengths[0]?.note ?? "Start tracking more data to identify your strongest habit.";
  const topRisk = risks[0]?.note ?? "Your tracked financial foundations are currently balanced.";
  const nextBestAction =
    risks[0]?.nextAction ?? "Keep your current habits consistent and review this monthly.";
  const summary =
    risks.length > 0
      ? `${topStrength} Your main constraint is ${risks[0].label.toLowerCase()}.`
      : "Your tracked financial habits are moving in a healthy direction.";

  return { score, metrics: components, rating, summary, topStrength, topRisk, nextBestAction };
}

export {
  type ComponentScore,
  clampScore,
  round,
  scoreRatio,
  debtScore,
  metric,
} from "./health-helpers";
