/**
 * Loan EMI, amortization schedule, and prepayment simulator — pure functions.
 */

export interface AmortizationRow {
  month: number;
  emi: number;
  principalComponent: number;
  interestComponent: number;
  remainingBalance: number;
}

export interface PrepaymentSimulationResult {
  baselineMonths: number;
  newMonths: number;
  monthsSaved: number;
  baselineTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
}

/** Computes standard monthly EMI from principal, annual interest rate (%), and tenure (months). */
export function calculateLoanEmi(
  principal: number,
  annualInterestRate: number,
  tenureMonths: number,
): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  const r = annualInterestRate / 12 / 100;
  if (r === 0) return Math.round((principal / tenureMonths) * 100) / 100;
  const factor = Math.pow(1 + r, tenureMonths);
  return Math.round(((principal * r * factor) / (factor - 1)) * 100) / 100;
}

/** Generates a month-by-month amortization schedule for the remaining balance. */
export function calculateLoanAmortization(
  outstandingBalance: number,
  annualInterestRate: number,
  emiAmount: number,
  maxMonths = 360,
): AmortizationRow[] {
  const rows: AmortizationRow[] = [];
  let balance = Math.max(0, outstandingBalance);
  const monthlyRate = Math.max(0, annualInterestRate) / 12 / 100;

  for (let month = 1; month <= maxMonths && balance > 0.01; month++) {
    const interest = Math.round(balance * monthlyRate * 100) / 100;
    const effectiveEmi = Math.min(balance + interest, Math.max(emiAmount, interest + 1));
    const principal = Math.round((effectiveEmi - interest) * 100) / 100;
    balance = Math.max(0, Math.round((balance - principal) * 100) / 100);
    rows.push({
      month,
      emi: Math.round(effectiveEmi * 100) / 100,
      principalComponent: principal,
      interestComponent: interest,
      remainingBalance: balance,
    });
  }
  return rows;
}

/** Simulates a one-time lump-sum prepayment plus optional recurring monthly extra payment. */
export function simulateLoanPrepayment(params: {
  outstandingBalance: number;
  annualInterestRate: number;
  emiAmount: number;
  lumpSumPrepayment?: number;
  extraMonthlyPayment?: number;
}): PrepaymentSimulationResult {
  const baseline = calculateLoanAmortization(
    params.outstandingBalance,
    params.annualInterestRate,
    params.emiAmount,
  );
  const reducedPrincipal = Math.max(0, params.outstandingBalance - (params.lumpSumPrepayment ?? 0));
  const accelerated = calculateLoanAmortization(
    reducedPrincipal,
    params.annualInterestRate,
    params.emiAmount + (params.extraMonthlyPayment ?? 0),
  );
  const baselineTotalInterest =
    Math.round(baseline.reduce((s, r) => s + r.interestComponent, 0) * 100) / 100;
  const newTotalInterest =
    Math.round(accelerated.reduce((s, r) => s + r.interestComponent, 0) * 100) / 100;

  return {
    baselineMonths: baseline.length,
    newMonths: accelerated.length,
    monthsSaved: Math.max(0, baseline.length - accelerated.length),
    baselineTotalInterest,
    newTotalInterest,
    interestSaved: Math.max(0, Math.round((baselineTotalInterest - newTotalInterest) * 100) / 100),
  };
}
