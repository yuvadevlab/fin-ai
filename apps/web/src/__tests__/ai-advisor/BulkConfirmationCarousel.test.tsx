import { fireEvent, render, screen, within } from "@testing-library/react";
import {
  AgentCardType,
  AgentConfirmationStatus,
  AgentToolName,
  BULK_ITEM_PREFIX,
  ConfirmationRowLabel,
  TransactionType,
} from "@fin-ai/shared-types";
import { describe, expect, it, vi } from "vitest";
import { BulkConfirmationCarousel } from "@/features/ai-advisor/components/BulkConfirmationCarousel";
import type { AgentConfirmation } from "@/features/ai-advisor/api/agentTypes";
import { UI_COPY } from "@/lib/ui-copy";

vi.mock("@/hooks", () => ({
  usePrivacyMode: () => ({ isPrivacyMode: false }),
}));

vi.mock("@/providers", () => ({
  useWorkspace: () => ({ isReadOnly: false }),
}));

const confirmation: AgentConfirmation = {
  actionId: "action-1",
  tool: AgentToolName.TRANSACTIONS_BULK_CREATE,
  status: AgentConfirmationStatus.PENDING,
  card: {
    type: AgentCardType.BULK_CONFIRMATION,
    title: "Record one transaction",
    rows: [
      [ConfirmationRowLabel.BULK_COUNT, "1"],
      [ConfirmationRowLabel.BULK_TOTAL, "₹100.00"],
      [`${BULK_ITEM_PREFIX}0__`, "start"],
      [ConfirmationRowLabel.TYPE, TransactionType.EXPENSE],
      [ConfirmationRowLabel.AMOUNT, "₹100.00"],
      [ConfirmationRowLabel.DATE, "2026-12-08"],
      [ConfirmationRowLabel.ACCOUNT, "Everyday account"],
      [ConfirmationRowLabel.CATEGORY, "Groceries"],
      [ConfirmationRowLabel.NOTES, "Market"],
    ],
  },
};

describe("BulkConfirmationCarousel", () => {
  it("keeps item details collapsed until the user opens the review list", () => {
    render(
      <BulkConfirmationCarousel
        confirmation={confirmation}
        onConfirm={vi.fn()}
        onReject={vi.fn()}
      />,
    );

    const reviewButton = screen.getByRole("button", {
      name: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.REVIEW_ITEMS(1),
    });

    expect(reviewButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();

    fireEvent.click(reviewButton);

    expect(
      screen.getByRole("button", {
        name: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.HIDE_ITEMS,
      }),
    ).toHaveAttribute("aria-expanded", "true");

    const reviewList = screen.getByRole("list", {
      name: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.A11Y_LABEL,
    });
    expect(within(reviewList).getByText("Groceries")).toBeInTheDocument();
    expect(within(reviewList).getByText("Everyday account")).toBeInTheDocument();
    expect(within(reviewList).getByText("Market", { exact: false })).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.HIDE_ITEMS,
      }),
    );

    expect(
      screen.queryByRole("list", { name: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.A11Y_LABEL }),
    ).not.toBeInTheDocument();
  });
});
