import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoanForm } from "@/features/loans/components/LoanForm";
import { INITIAL_LOAN_FORM_VALUES } from "@/features/loans/components/loan-types";

describe("LoanForm", () => {
  it("keeps required input semantics without showing required marks", () => {
    render(<LoanForm values={INITIAL_LOAN_FORM_VALUES} errors={{}} onChange={vi.fn()} />);

    expect(screen.getByLabelText("Loan Name")).toBeRequired();
    expect(screen.getByLabelText("Original Principal")).toBeRequired();
    expect(screen.queryByText("*")).not.toBeInTheDocument();
  });
});
