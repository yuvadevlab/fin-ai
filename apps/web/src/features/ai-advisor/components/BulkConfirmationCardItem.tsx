"use client";

import { Calendar, Check, CreditCard, FileText, Tag, X } from "lucide-react";
import { Text, cn } from "@fin-ai/ui";
import { usePrivacyMode } from "@/hooks";
import { UI_COPY } from "@/lib/ui-copy";
import { AgentConfirmationStatus, TransactionType } from "@fin-ai/shared-types";
import type { BulkTransactionItem } from "../utils/parseBulkRows";

export interface BulkConfirmationCardItemProps {
  item: BulkTransactionItem;
  index: number;
  totalCount: number;
  itemStatus: AgentConfirmationStatus;
}

const TYPE_STYLES: Record<string, { badge: string; modifier: string }> = {
  [TransactionType.INCOME]: {
    badge: "fn-confirm-card-type-badge--income",
    modifier: "fn-bulk-review-row--income",
  },
  [TransactionType.EXPENSE]: {
    badge: "fn-confirm-card-type-badge--expense",
    modifier: "fn-bulk-review-row--expense",
  },
  [TransactionType.TRANSFER]: {
    badge: "fn-confirm-card-type-badge--transfer",
    modifier: "fn-bulk-review-row--transfer",
  },
  [TransactionType.INVESTMENT]: {
    badge: "fn-confirm-card-type-badge--investment",
    modifier: "fn-bulk-review-row--investment",
  },
  [TransactionType.GOAL]: {
    badge: "fn-confirm-card-type-badge--goal",
    modifier: "fn-bulk-review-row--goal",
  },
};

export function BulkConfirmationCardItem({
  item,
  index,
  totalCount,
  itemStatus,
}: BulkConfirmationCardItemProps) {
  const typeStyle = TYPE_STYLES[item.type.toUpperCase()] ?? TYPE_STYLES[TransactionType.EXPENSE];
  const { isPrivacyMode } = usePrivacyMode();
  const mask = (v: string) => (isPrivacyMode ? "••••••" : v);
  const maskAmount = (v: string) => (isPrivacyMode ? "₹ ••••••" : v);

  return (
    <div
      data-card-index={index}
      role="listitem"
      className={cn(
        "fn-bulk-review-row",
        typeStyle.modifier,
        itemStatus === AgentConfirmationStatus.REJECTED && "fn-bulk-review-row--rejected",
        itemStatus === AgentConfirmationStatus.EXECUTED && "fn-bulk-review-row--executed",
      )}
    >
      <div className="fn-bulk-review-row-header">
        <span className="fn-bulk-review-row-index">
          {UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.ITEM_INDEX(index + 1, totalCount)}
        </span>
        <span className={cn("fn-bulk-review-row-badge", typeStyle.badge)}>{item.type}</span>
      </div>

      <div className="fn-bulk-review-row-amount-wrap">
        <Text className="fn-bulk-review-row-amount">{maskAmount(item.amount)}</Text>
      </div>

      <div className="fn-bulk-review-row-meta-list">
        <div className="fn-bulk-review-row-meta">
          <Tag className="fn-bulk-review-row-meta-icon" />
          <span className="fn-bulk-review-row-category">{item.category}</span>
        </div>
        <div className="fn-bulk-review-row-meta">
          <CreditCard className="fn-bulk-review-row-meta-icon" />
          <span className="fn-bulk-review-row-meta-text">{mask(item.account)}</span>
        </div>
        <div className="fn-bulk-review-row-meta">
          <Calendar className="fn-bulk-review-row-meta-icon" />
          <span className="fn-bulk-review-row-meta-text">{item.date}</span>
        </div>
        {item.notes && (
          <div className="fn-bulk-review-row-meta">
            <FileText className="fn-bulk-review-row-meta-icon" />
            <span className="fn-bulk-review-row-meta-text">"{item.notes}"</span>
          </div>
        )}
      </div>

      {/* Status badge — only shown for resolved items */}
      {itemStatus !== AgentConfirmationStatus.PENDING && (
        <div className="fn-bulk-review-row-footer">
          {itemStatus === AgentConfirmationStatus.EXECUTED ? (
            <span className="fn-bulk-review-row-status--executed">
              <Check className="fn-bulk-review-row-status-icon" />{" "}
              {UI_COPY.ADVISOR.CONFIRMATION_STATUS.RECORDED}
            </span>
          ) : (
            <span className="fn-bulk-review-row-status--rejected">
              <X className="fn-bulk-review-row-status-icon" />{" "}
              {UI_COPY.ADVISOR.CONFIRMATION_STATUS.CANCELLED}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
