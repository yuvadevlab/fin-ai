"use client";

import { useId, useState } from "react";
import { Check, ChevronDown, ChevronUp, Layers, Loader2, X } from "lucide-react";
import { Button, Text, cn } from "@fin-ai/ui";
import { formatINR } from "@fin-ai/finance-engine";
import { usePrivacyMode } from "@/hooks";
import { useWorkspace } from "@/providers";
import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import type { AgentConfirmation } from "../api/agentTypes";
import { parseBulkRows, type BulkTransactionItem } from "../utils/parseBulkRows";
import { BulkConfirmationCardItem } from "./BulkConfirmationCardItem";
import { getBulkItemStatusResolver } from "./bulk-confirmation-status";
import { UI_COPY } from "@/lib/ui-copy";

interface BulkConfirmationCarouselProps {
  confirmation: AgentConfirmation;
  onConfirm: (actionId: string, tool: string, itemIndex?: number) => Promise<unknown> | void;
  onReject: (actionId: string, itemIndex?: number) => Promise<unknown> | void;
  disabled?: boolean;
  isExecuting?: boolean;
}

export function BulkConfirmationCarousel({
  confirmation,
  onConfirm,
  onReject,
  disabled = false,
  isExecuting = false,
}: BulkConfirmationCarouselProps) {
  const { card, actionId, tool } = confirmation;
  const { total, items } = parseBulkRows(card.rows ?? []);

  const reviewListId = useId();
  const [isReviewExpanded, setIsReviewExpanded] = useState(false);
  const [itemStatuses, setItemStatuses] = useState<Record<number, AgentConfirmationStatus>>({});

  const getItemStatus = getBulkItemStatusResolver(confirmation, items, itemStatuses);

  const pendingItems = items
    .map((it, i) => ({ it, i }))
    .filter(({ i }) => getItemStatus(i) === AgentConfirmationStatus.PENDING);
  const pendingCount = pendingItems.length;
  const executedCount = items.filter(
    (_, i) => getItemStatus(i) === AgentConfirmationStatus.EXECUTED,
  ).length;
  const rejectedCount = items.filter(
    (_, i) => getItemStatus(i) === AgentConfirmationStatus.REJECTED,
  ).length;
  const isAllResolved = pendingCount === 0;

  const pendingSum = pendingItems.reduce(
    (sum, { it }) => sum + (parseFloat(it.amount.replace(/[^0-9.-]+/g, "")) || 0),
    0,
  );
  const executedSum = items
    .filter((_, i) => getItemStatus(i) === AgentConfirmationStatus.EXECUTED)
    .reduce((sum, it) => sum + (parseFloat(it.amount.replace(/[^0-9.-]+/g, "")) || 0), 0);
  const displayTotal =
    pendingCount === items.length
      ? total
      : isAllResolved
        ? executedCount > 0
          ? formatINR(executedSum)
          : total
        : formatINR(pendingSum);
  const { isPrivacyMode } = usePrivacyMode();
  const { isReadOnly } = useWorkspace();
  const maskedTotal = isPrivacyMode ? "₹ ••••••" : displayTotal;

  const handleConfirmAll = async () => {
    if (disabled || isExecuting || isReadOnly) return;
    await onConfirm(actionId, tool);
    setItemStatuses((prev) => {
      const next = { ...prev };
      items.forEach((_, i) => {
        if (next[i] !== AgentConfirmationStatus.REJECTED)
          next[i] = AgentConfirmationStatus.EXECUTED;
      });
      return next;
    });
  };

  const handleRejectAll = async () => {
    if (disabled || isExecuting) return;
    await onReject(actionId);
    setItemStatuses((prev) => {
      const next = { ...prev };
      items.forEach((_, i) => {
        if (next[i] !== AgentConfirmationStatus.EXECUTED)
          next[i] = AgentConfirmationStatus.REJECTED;
      });
      return next;
    });
  };

  return (
    <div className="fn-bulk-confirm-container">
      {/* Header bar */}
      <div className="fn-bulk-confirm-header">
        <div className="fn-bulk-confirm-header-left">
          <div className="fn-bulk-confirm-header-icon-wrap">
            <Layers className="fn-bulk-confirm-header-icon" aria-hidden="true" />
          </div>
          <div>
            <Text className="fn-bulk-confirm-header-title">
              {!isAllResolved
                ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.RECORD_TRANSACTIONS(pendingCount)
                : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.BATCH_TRANSACTIONS}
            </Text>
            <Text className="fn-bulk-confirm-header-subtitle">
              {UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.TOTAL}{" "}
              <span className="fn-bulk-confirm-total-val">{maskedTotal}</span>
            </Text>
          </div>
        </div>

        {/* Review and confirmation actions */}
        <div className="fn-bulk-confirm-header-actions">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="fn-bulk-confirm-review-btn"
            aria-expanded={isReviewExpanded}
            aria-controls={reviewListId}
            onClick={() => setIsReviewExpanded((expanded) => !expanded)}
          >
            {isReviewExpanded ? (
              <ChevronUp className="fn-icon-sm" aria-hidden="true" />
            ) : (
              <ChevronDown className="fn-icon-sm" aria-hidden="true" />
            )}
            {isReviewExpanded
              ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.HIDE_ITEMS
              : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.REVIEW_ITEMS(items.length)}
          </Button>

          {!isAllResolved ? (
            <div className="fn-bulk-confirm-bulk-actions">
              <Button
                type="button"
                size="sm"
                className="fn-bulk-confirm-all-btn"
                disabled={disabled || isExecuting || isReadOnly}
                onClick={handleConfirmAll}
              >
                {isExecuting ? (
                  <Loader2 className="fn-icon-sm fn-icon-spin" />
                ) : (
                  <Check className="fn-icon-sm" />
                )}
                {UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CONFIRM_ALL(pendingCount)}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="fn-bulk-cancel-all-btn"
                disabled={disabled || isExecuting}
                onClick={handleRejectAll}
              >
                <X className="fn-icon-sm" />
                {items.length === 1
                  ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCEL_SINGLE
                  : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCEL_ALL}
              </Button>
            </div>
          ) : (
            <span
              className={cn(
                "fn-bulk-confirm-status-pill",
                rejectedCount === items.length ? "is-rejected" : "is-executed",
              )}
            >
              {rejectedCount === items.length
                ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCELLED
                : items.length === 1
                  ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.SINGLE_RECORDED
                  : executedCount === items.length
                    ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.ALL_RECORDED
                    : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.RESOLVED_COUNTS(
                        executedCount,
                        rejectedCount,
                      )}
            </span>
          )}
        </div>
      </div>

      <div
        id={reviewListId}
        className="fn-bulk-confirm-review-list"
        role="list"
        aria-label={UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.A11Y_LABEL}
        hidden={!isReviewExpanded}
      >
        {items.map((tx: BulkTransactionItem, idx: number) => (
          <BulkConfirmationCardItem
            key={idx}
            item={tx}
            index={idx}
            totalCount={items.length}
            itemStatus={getItemStatus(idx)}
          />
        ))}
      </div>

      {/* Footer hint */}
      {!isAllResolved && (
        <Text className={cn("fn-bulk-confirm-footer-hint", isReadOnly && "is-error")}>
          {isReadOnly
            ? UI_COPY.WORKSPACES.READ_ONLY_BANNER
            : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.FOOTER_HINT}
        </Text>
      )}
    </div>
  );
}
