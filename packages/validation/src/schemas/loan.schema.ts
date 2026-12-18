import { LoanType } from "@fin-ai/shared-types";
import { z } from "zod";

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
