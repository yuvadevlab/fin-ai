"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Button,
  ContentCard,
  KPIGrid,
  PageContainer,
  PageHeader,
  SectionHeader,
  StatCard,
  toast,
} from "@fin-ai/ui";
import { formatINR } from "@fin-ai/finance-engine";
import { LoanType } from "@fin-ai/shared-types";
import { apiClient } from "@/lib/api-client";

interface LoanRecord {
  id: string;
  name: string;
  lender?: string | null;
  type: string;
  principalAmount: number;
  outstandingBalance: number;
  interestRateAnnual: number;
  tenureMonths: number;
  emiAmount: number;
  isActive: boolean;
}

interface LoansSummaryResponse {
  loans: LoanRecord[];
  totalOutstandingDebt: number;
  totalReceivables: number;
  monthlyEmiCommitment: number;
}

export function LoansPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [principal, setPrincipal] = useState("500000");
  const [rate, setRate] = useState("9.5");
  const [tenure, setTenure] = useState("60");

  const { data } = useQuery({
    queryKey: ["loans"],
    queryFn: () => apiClient.get<LoansSummaryResponse>("/loans"),
  });

  const createLoan = useMutation({
    mutationFn: () =>
      apiClient.post("/loans", {
        name: name.trim() || "Personal Loan",
        type: LoanType.BANK_PERSONAL_LOAN,
        principalAmount: Number(principal) || 0,
        interestRateAnnual: Number(rate) || 0,
        tenureMonths: Number(tenure) || 12,
      }),
    onSuccess: () => {
      setName("");
      void queryClient.invalidateQueries({ queryKey: ["loans"] });
      toast.success("Loan added");
    },
    onError: () => toast.error("Failed to create loan"),
  });

  const loans = data?.loans ?? [];

  return (
    <PageContainer>
      <PageHeader
        title="Loans & Liabilities"
        description="Track EMIs, outstanding principal, credit card installments, and prepayments."
      />

      <KPIGrid>
        <StatCard
          label="Total Outstanding Debt"
          value={formatINR(data?.totalOutstandingDebt ?? 0)}
        />
        <StatCard
          label="Monthly EMI Commitment"
          value={formatINR(data?.monthlyEmiCommitment ?? 0)}
        />
        <StatCard label="Lent / Receivables" value={formatINR(data?.totalReceivables ?? 0)} />
        <StatCard label="Active Loans" value={String(loans.filter((l) => l.isActive).length)} />
      </KPIGrid>

      <ContentCard>
        <SectionHeader title="Add Loan" />
        <div className="fn-form-row">
          <input
            className="fn-input"
            placeholder="Loan name (e.g., Home Loan)"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="fn-input"
            type="number"
            placeholder="Principal"
            value={principal}
            onChange={(e) => setPrincipal(e.target.value)}
          />
          <input
            className="fn-input"
            type="number"
            step="0.1"
            placeholder="Interest %"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
          />
          <input
            className="fn-input"
            type="number"
            placeholder="Tenure (months)"
            value={tenure}
            onChange={(e) => setTenure(e.target.value)}
          />
          <Button onClick={() => createLoan.mutate()} disabled={createLoan.isPending}>
            Add Loan
          </Button>
        </div>
      </ContentCard>

      <ContentCard>
        <SectionHeader title="Active & Closed Loans" />
        {loans.length === 0 ? (
          <p className="fn-muted-text">No loans tracked yet.</p>
        ) : (
          <div className="fn-list-stack">
            {loans.map((loan) => (
              <div key={loan.id} className="fn-list-row">
                <div>
                  <strong>{loan.name}</strong>
                  <p className="fn-muted-text">
                    {loan.type} • {loan.interestRateAnnual}% p.a. • EMI {formatINR(loan.emiAmount)}
                  </p>
                </div>
                <div>
                  <strong>{formatINR(loan.outstandingBalance)}</strong>
                  <p className="fn-muted-text">of {formatINR(loan.principalAmount)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </ContentCard>
    </PageContainer>
  );
}
