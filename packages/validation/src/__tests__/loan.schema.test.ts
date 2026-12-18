import { describe, expect, it } from "vitest";
import { LoanType } from "@fin-ai/shared-types";
import { createLoanSchema } from "../schemas/loan.schema";

describe("createLoanSchema", () => {
  it("accepts valid loan details", () => {
    expect(
      createLoanSchema.safeParse({
        name: "  Home loan  ",
        type: LoanType.HOME_LOAN,
        principalAmount: 1_000_000,
        interestRateAnnual: 8.5,
        tenureMonths: 240,
      }).success,
    ).toBe(true);
  });

  it("rejects values outside the API loan constraints", () => {
    expect(
      createLoanSchema.safeParse({
        name: " ",
        type: LoanType.HOME_LOAN,
        principalAmount: 0,
        interestRateAnnual: 101,
        tenureMonths: 481,
      }).success,
    ).toBe(false);
  });
});
