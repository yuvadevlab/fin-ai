"use client";

import { PrivacyMoney } from "@/components";
import { usePrivacyMode } from "@/hooks";
import { UI_COPY } from "@/lib/ui-copy";
import { ProgressCard } from "@fin-ai/ui";
import type { LoanRecord } from "./loan-types";

interface LoanListProps {
  loans: LoanRecord[];
}

function getRepaidPercent(loan: LoanRecord): number {
  if (loan.principalAmount <= 0) return 0;
  return Math.round(
    Math.min(
      100,
      Math.max(0, ((loan.principalAmount - loan.outstandingBalance) / loan.principalAmount) * 100),
    ),
  );
}

export function LoanList({ loans }: LoanListProps) {
  const { isPrivacyMode } = usePrivacyMode();

  return (
    <section className="fn-entity-grid" aria-label={UI_COPY.LOANS.LOAN_LIST_TITLE}>
      {loans.map((loan) => {
        const repaidPercent = getRepaidPercent(loan);
        const outstandingPercent = Math.min(100, Math.max(0, 100 - repaidPercent));
        const subtitle = [
          UI_COPY.LOANS.TYPE_LABELS[loan.type],
          loan.lender,
          `${loan.interestRateAnnual}% ${UI_COPY.LOANS.PER_YEAR_SHORT}`,
        ]
          .filter(Boolean)
          .join(" · ");

        return (
          <ProgressCard
            key={loan.id}
            className="fn-loan-progress-card"
            title={loan.name}
            subtitle={subtitle}
            value={loan.outstandingBalance}
            target={loan.principalAmount}
            percentage={outstandingPercent}
            unit="₹"
            masked={isPrivacyMode}
            statusBadge={
              <span
                className={`fn-loan-status ${
                  loan.isActive ? "fn-loan-status--active" : "fn-loan-status--closed"
                }`}
              >
                {loan.isActive ? UI_COPY.LOANS.STATUS_ACTIVE : UI_COPY.LOANS.STATUS_CLOSED}
              </span>
            }
            footerLeft={
              <span>
                {UI_COPY.LOANS.EMI_AMOUNT}: <PrivacyMoney value={loan.emiAmount} />
              </span>
            }
            footerRight={<span>{UI_COPY.LOANS.PERCENT_OUTSTANDING(outstandingPercent)}</span>}
          />
        );
      })}
    </section>
  );
}
