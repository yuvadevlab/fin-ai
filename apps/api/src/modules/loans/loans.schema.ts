import { z } from "zod";
import { LoanType } from "@fin-ai/shared-types";

export const createLoanSchema = z.object({
  name: z.string().trim().min(1).max(120),
  lender: z.string().trim().max(120).optional(),
  type: z.nativeEnum(LoanType),
  principalAmount: z.number().positive(),
  outstandingBalance: z.number().nonnegative().optional(),
  interestRateAnnual: z.number().min(0).max(100),
  tenureMonths: z.number().int().positive().max(480),
  emiAmount: z.number().nonnegative().optional(),
  startDate: z.string().datetime().optional(),
  dueDayOfMonth: z.number().int().min(1).max(31).optional(),
  linkedPaymentAccountId: z.string().uuid().optional(),
  linkedCardAccountId: z.string().uuid().optional(),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;

export const recordLoanPaymentSchema = z.object({
  amount: z.number().positive(),
  paymentDate: z.string().datetime().optional(),
  notes: z.string().max(300).optional(),
});

export type RecordLoanPaymentInput = z.infer<typeof recordLoanPaymentSchema>;

export const simulatePrepaymentSchema = z.object({
  lumpSumPrepayment: z.number().nonnegative().default(0),
  extraMonthlyPayment: z.number().nonnegative().default(0),
});

export type SimulatePrepaymentInput = z.infer<typeof simulatePrepaymentSchema>;
