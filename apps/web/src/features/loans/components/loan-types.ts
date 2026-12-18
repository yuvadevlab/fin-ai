import { LoanType } from "@fin-ai/shared-types";
import type { CreateLoanInput } from "@fin-ai/validation";

export type CreateLoanPayload = CreateLoanInput;

export interface LoanFormValues {
  name: string;
  type: LoanType;
  principalAmount: string;
  interestRateAnnual: string;
  tenureMonths: string;
}

export interface LoanRecord {
  id: string;
  name: string;
  lender?: string | null;
  type: LoanType;
  principalAmount: number;
  outstandingBalance: number;
  interestRateAnnual: number;
  tenureMonths: number;
  emiAmount: number;
  isActive: boolean;
}

export interface LoansSummaryResponse {
  loans: LoanRecord[];
  totalOutstandingDebt: number;
  totalReceivables: number;
  monthlyEmiCommitment: number;
}

export const INITIAL_LOAN_FORM_VALUES: LoanFormValues = {
  name: "",
  type: LoanType.BANK_PERSONAL_LOAN,
  principalAmount: "",
  interestRateAnnual: "",
  tenureMonths: "",
};
