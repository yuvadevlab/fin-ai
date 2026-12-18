"use client";

import { KPIGrid, StatCard } from "@fin-ai/ui";
import { PrivacyMoney } from "@/components";
import { UI_COPY } from "@/lib/ui-copy";
import type { LoansSummaryResponse } from "./loan-types";

interface LoanSummaryCardsProps {
  data?: LoansSummaryResponse;
  isLoading: boolean;
  isError: boolean;
}

export function LoanSummaryCards({ data, isLoading, isError }: LoanSummaryCardsProps) {
  const activeLoanCount = data?.loans.filter((loan) => loan.isActive).length ?? 0;
  const canShowValues = data !== undefined && !isError;

  return (
    <KPIGrid aria-label={UI_COPY.LOANS.SUMMARY_ARIA} aria-busy={isLoading}>
      <StatCard
        label={UI_COPY.LOANS.TOTAL_OUTSTANDING}
        value={
          canShowValues ? (
            <PrivacyMoney value={data.totalOutstandingDebt} />
          ) : (
            UI_COPY.LOANS.VALUE_UNAVAILABLE
          )
        }
        hint={UI_COPY.LOANS.TOTAL_OUTSTANDING_HINT}
      />
      <StatCard
        label={UI_COPY.LOANS.MONTHLY_EMI}
        value={
          canShowValues ? (
            <PrivacyMoney value={data.monthlyEmiCommitment} />
          ) : (
            UI_COPY.LOANS.VALUE_UNAVAILABLE
          )
        }
        hint={UI_COPY.LOANS.MONTHLY_EMI_HINT}
      />
      <StatCard
        label={UI_COPY.LOANS.RECEIVABLES}
        value={
          canShowValues ? (
            <PrivacyMoney value={data.totalReceivables} />
          ) : (
            UI_COPY.LOANS.VALUE_UNAVAILABLE
          )
        }
        hint={UI_COPY.LOANS.RECEIVABLES_HINT}
      />
      <StatCard
        label={UI_COPY.LOANS.ACTIVE_LOANS}
        value={canShowValues ? String(activeLoanCount) : UI_COPY.LOANS.VALUE_UNAVAILABLE}
        hint={UI_COPY.LOANS.ACTIVE_LOANS_HINT}
      />
    </KPIGrid>
  );
}
