import { z } from "zod";
import { createLoanSchema, type CreateLoanInput } from "@fin-ai/validation";

export { createLoanSchema };
export type { CreateLoanInput };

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
