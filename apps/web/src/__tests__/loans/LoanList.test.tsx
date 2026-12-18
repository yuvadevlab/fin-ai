import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoanList } from "@/features/loans/components/LoanList";
import type { LoanRecord } from "@/features/loans/components/loan-types";

const loans: LoanRecord[] = [
  {
    id: "loan-active",
    name: "Home loan",
    lender: "Example Bank",
    type: "HOME_LOAN",
    principalAmount: 1_000_000,
    outstandingBalance: 600_000,
    interestRateAnnual: 8.5,
    tenureMonths: 120,
    emiAmount: 12_500,
    isActive: true,
  },
  {
    id: "loan-closed",
    name: "Closed loan",
    type: "BANK_PERSONAL_LOAN",
    principalAmount: 200,
    outstandingBalance: 200,
    interestRateAnnual: 0,
    tenureMonths: 1,
    emiAmount: 0,
    isActive: false,
  },
];

describe("LoanList", () => {
  it("renders loan details using the shared progress-card pattern", () => {
    render(<LoanList loans={loans} />);

    expect(screen.getByText("Home loan")).toBeInTheDocument();
    expect(screen.getByText(/Example Bank/)).toBeInTheDocument();
    expect(screen.getByText("Active")).toBeInTheDocument();
    expect(screen.getByText("Closed")).toBeInTheDocument();
    expect(screen.getByText("60% outstanding")).toBeInTheDocument();
  });
});
