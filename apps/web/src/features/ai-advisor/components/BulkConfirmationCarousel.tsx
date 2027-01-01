"use client";

import { useState } from "react";
import { Layers } from "lucide-react";
import {
  ActionCardFooter,
  ActionCardLedger,
  ActionCardShell,
  ActionCardStatus,
  ActionCardTone,
  type ActionCardLedgerItem,
} from "@fin-ai/ui";
import { formatINR } from "@fin-ai/finance-engine";
import { usePrivacyMode } from "@/hooks";
import { useWorkspace } from "@/providers";
import { AgentConfirmationStatus, TransactionType } from "@fin-ai/shared-types";
import type { AgentConfirmation } from "../api/agentTypes";
import { parseBulkRows } from "../utils/parseBulkRows";
import { getBulkItemStatusResolver } from "./bulk-confirmation-status";
import { UI_COPY } from "@/lib/ui-copy";

interface BulkConfirmationCarouselProps {
  confirmation: AgentConfirmation;
  onConfirm: (actionId: string, tool: string, itemIndex?: number) => Promise<unknown> | void;
  onReject: (actionId: string, itemIndex?: number) => Promise<unknown> | void;
  disabled?: boolean;
  isExecuting?: boolean;
}

/**
 * Responsive multi-entry batch confirmation ledger powered by ActionCard primitives.
 */
export function BulkConfirmationCarousel({
  confirmation,
  onConfirm,
  onReject,
  disabled = false,
  isExecuting = false,
}: BulkConfirmationCarouselProps) {
  const { card, actionId, tool } = confirmation;
  const { total, items } = parseBulkRows(card.rows ?? []);

  const [isExpanded, setIsExpanded] = useState(false);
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
        if (next[i] !== AgentConfirmationStatus.REJECTED) {
          next[i] = AgentConfirmationStatus.EXECUTED;
        }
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
        if (next[i] !== AgentConfirmationStatus.EXECUTED) {
          next[i] = AgentConfirmationStatus.REJECTED;
        }
      });
      return next;
    });
  };

  const handleToggleItem = async (index: number) => {
    if (disabled || isExecuting) return;
    const current = getItemStatus(index);
    if (current === AgentConfirmationStatus.PENDING) {
      await onReject(actionId, index);
      setItemStatuses((prev) => ({ ...prev, [index]: AgentConfirmationStatus.REJECTED }));
    }
  };

  const shellStatus: ActionCardStatus = isExecuting
    ? ActionCardStatus.EXECUTING
    : !isAllResolved
      ? ActionCardStatus.PENDING
      : executedCount > 0
        ? ActionCardStatus.EXECUTED
        : ActionCardStatus.REJECTED;

  const statusLabel = isExecuting
    ? UI_COPY.ADVISOR.CONFIRMATION_STATUS.EXECUTING
    : !isAllResolved
      ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.REVIEW_ITEMS(pendingCount)
      : executedCount === items.length
        ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.ALL_RECORDED
        : executedCount > 0
          ? UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.RESOLVED_COUNTS(executedCount, rejectedCount)
          : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCELLED;

  const ledgerItems: ActionCardLedgerItem[] = items.map((item, index) => ({
    id: `${actionId}-${index}`,
    title: item.category || item.notes || item.type,
    tone:
      item.type === TransactionType.EXPENSE
        ? ActionCardTone.DESTRUCTIVE
        : item.type === TransactionType.TRANSFER
          ? ActionCardTone.WARNING
          : ActionCardTone.POSITIVE,
    amount: isPrivacyMode ? "₹ •••••" : item.amount,
    meta: [item.account, item.date, item.notes].filter((v): v is string => Boolean(v)),
    excluded: getItemStatus(index) === AgentConfirmationStatus.REJECTED,
  }));

  return (
    <ActionCardShell
      title={card.title}
      subtitle={`${items.length} entries`}
      icon={<Layers className="h-4 w-4" />}
      tone={ActionCardTone.INFO}
      status={shellStatus}
      statusLabel={isAllResolved || isExecuting ? statusLabel : undefined}
      heroValue={maskedTotal}
      footer={
        !isAllResolved ? (
          <ActionCardFooter
            noticeText={isReadOnly ? UI_COPY.WORKSPACES.READ_ONLY_BANNER : statusLabel}
            isErrorNotice={isReadOnly}
            confirmLabel={
              isExecuting
                ? UI_COPY.ADVISOR.CONFIRMATION.CONFIRMING_ACTION
                : UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CONFIRM_ALL(pendingCount)
            }
            cancelLabel={UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCEL_ALL}
            onConfirm={handleConfirmAll}
            onCancel={handleRejectAll}
            confirmDisabled={disabled || isReadOnly}
            cancelDisabled={disabled}
            isExecuting={isExecuting}
          />
        ) : undefined
      }
    >
      <ActionCardLedger
        items={ledgerItems}
        summaryText={`${pendingCount} of ${items.length} active`}
        listLabel={UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.A11Y_LABEL}
        expanded={isExpanded}
        onToggleExpand={() => setIsExpanded((prev) => !prev)}
        expandLabel={UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.REVIEW_ITEMS(items.length)}
        collapseLabel={UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.HIDE_ITEMS}
        onToggleItem={handleToggleItem}
        canToggleItems={!isAllResolved && !disabled && !isExecuting}
      />
    </ActionCardShell>
  );
}
