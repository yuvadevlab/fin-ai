/**
 * XIRR (Extended Internal Rate of Return) calculation for irregular cash flows.
 */

export interface XirrCashFlow {
  amount: number;
  date: Date | string;
}

/**
 * Computes annualized XIRR (%) via Newton-Raphson iteration.
 * Negative amounts represent investments/outflows; positive amounts represent redemptions/current value.
 */
export function calculateXirr(cashFlows: XirrCashFlow[], guess = 0.12): number | null {
  if (cashFlows.length < 2) return null;
  const parsed = cashFlows.map((cf) => ({
    amount: cf.amount,
    time: new Date(cf.date).getTime(),
  }));
  const hasPositive = parsed.some((cf) => cf.amount > 0);
  const hasNegative = parsed.some((cf) => cf.amount < 0);
  if (!hasPositive || !hasNegative) return null;

  const t0 = Math.min(...parsed.map((cf) => cf.time));
  const msPerYear = 365.25 * 24 * 60 * 60 * 1000;
  const flows = parsed.map((cf) => ({
    amount: cf.amount,
    years: (cf.time - t0) / msPerYear,
  }));

  let rate = guess;
  for (let i = 0; i < 60; i++) {
    let f = 0;
    let df = 0;
    for (const cf of flows) {
      const base = 1 + rate;
      if (base <= 0) return null;
      const factor = Math.pow(base, -cf.years);
      f += cf.amount * factor;
      df -= cf.years * cf.amount * Math.pow(base, -cf.years - 1);
    }
    if (Math.abs(f) < 1e-6) return Math.round(rate * 10000) / 100;
    if (Math.abs(df) < 1e-10) break;
    const next = rate - f / df;
    if (Math.abs(next - rate) < 1e-7) return Math.round(next * 10000) / 100;
    rate = Math.max(-0.99, Math.min(10, next));
  }
  return Math.round(rate * 10000) / 100;
}
