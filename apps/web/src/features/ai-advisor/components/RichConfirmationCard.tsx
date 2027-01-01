"use client";

import { useState } from "react";
import { ArrowLeftRight, ShieldAlert, TrendingDown, TrendingUp } from "lucide-react";
import {
  ActionCardFooter,
  ActionCardMetaGrid,
  ActionCardFlow,
  ActionCardShell,
  ActionCardStatus,
  ActionCardTone,
} from "@fin-ai/ui";
import { usePrivacyMode } from "@/hooks";
import { useWorkspace } from "@/providers";
import type { AgentConfirmation } from "../api/agentTypes";
import {
  AgentCardType,
  AgentConfirmationStatus,
  AgentToolName,
  ConfirmationRowLabel,
  TransactionType,
} from "@fin-ai/shared-types";
import { partitionRows } from "../utils/partitionRows";
import { formatConfirmationLabel } from "../utils/confirmationDisplay";
import {
  CONFIRMATION_MASK_PATTERNS,
  CONFIRMATION_ROW_KEY,
  STATUS_META,
} from "../utils/confirmationCardStyles";
import { BulkConfirmationCarousel } from "./BulkConfirmationCarousel";
import { ConfirmationEffectPreview } from "./ConfirmationEffectPreview";
import { UI_COPY } from "@/lib/ui-copy";
import type { AgentEditableParam } from "@yuva-devlab/agent-protocol";

interface RichConfirmationCardProps {
  confirmation: AgentConfirmation;
  onConfirm: (
    actionId: string,
    tool: string,
    editedParams?: Record<string, string | number | boolean>,
  ) => void;
  onReject: (actionId: string, itemIndex?: number) => void;
  disabled?: boolean;
  isExecuting?: boolean;
}

const TX_TONE_MAP: Record<string, ActionCardTone> = {
  [TransactionType.INCOME]: ActionCardTone.POSITIVE,
  [TransactionType.EXPENSE]: ActionCardTone.DESTRUCTIVE,
  [TransactionType.TRANSFER]: ActionCardTone.WARNING,
};

function resolveCardStatus(
  status: AgentConfirmationStatus,
  isExecuting: boolean,
): ActionCardStatus {
  if (isExecuting) return ActionCardStatus.EXECUTING;
  if (status === AgentConfirmationStatus.EXECUTED) return ActionCardStatus.EXECUTED;
  if (status === AgentConfirmationStatus.REJECTED || status === AgentConfirmationStatus.FAILED) {
    return ActionCardStatus.REJECTED;
  }
  return ActionCardStatus.PENDING;
}

function resolveCardIcon(txType?: string) {
  if (txType === TransactionType.INCOME) return <TrendingUp className="h-4 w-4" />;
  if (txType === TransactionType.EXPENSE) return <TrendingDown className="h-4 w-4" />;
  if (txType === TransactionType.TRANSFER) return <ArrowLeftRight className="h-4 w-4" />;
  return <ShieldAlert className="h-4 w-4" />;
}

/**
 * Rich confirmation card for single agent-proposed write action.
 * Dynamically routes to receipt, transfer-flow, or generic key-value layouts.
 */
export function RichConfirmationCard({
  confirmation,
  onConfirm,
  onReject,
  disabled = false,
  isExecuting = false,
}: RichConfirmationCardProps) {
  const [editedParams, setEditedParams] = useState<Record<string, string | number | boolean>>(() =>
    Object.fromEntries(
      (confirmation.editableParams ?? []).map((param) => [param.key, param.value]),
    ),
  );
  const { isPrivacyMode } = usePrivacyMode();
  const { isReadOnly } = useWorkspace();

  const isBulkConfirmation =
    confirmation.card.type === AgentCardType.BULK_CONFIRMATION ||
    confirmation.tool === AgentToolName.TRANSACTIONS_BULK_CREATE;

  if (isBulkConfirmation) {
    return (
      <BulkConfirmationCarousel
        confirmation={confirmation}
        onConfirm={(actionId, tool) => onConfirm(actionId, tool)}
        onReject={onReject}
        disabled={disabled}
        isExecuting={isExecuting}
      />
    );
  }

  const { card, status } = confirmation;
  const pending = status === AgentConfirmationStatus.PENDING;
  const statusLabel = isExecuting
    ? UI_COPY.ADVISOR.CONFIRMATION_STATUS.EXECUTING
    : STATUS_META[status].label;

  const { effectRows, detailRows } = partitionRows(card.rows ?? []);
  const typeRow = detailRows.find(([k]) => k.toLowerCase() === CONFIRMATION_ROW_KEY.TYPE);
  const amountRow = detailRows.find(([k]) => k.toLowerCase() === CONFIRMATION_ROW_KEY.AMOUNT);
  const txType = typeRow?.[1];
  const isTransfer = txType === TransactionType.TRANSFER;

  const fromAccountRow = detailRows.find(
    ([k]) => k.toLowerCase() === ConfirmationRowLabel.ACCOUNT.toLowerCase(),
  );
  const toAccountRow = detailRows.find(
    ([k]) => k.toLowerCase() === ConfirmationRowLabel.TO_ACCOUNT.toLowerCase(),
  );
  const showTransferFlow = isTransfer && Boolean(fromAccountRow && toAccountRow);

  const maskValue = (key: string, value: string): string => {
    if (!isPrivacyMode) return value;
    if (
      CONFIRMATION_MASK_PATTERNS.SENSITIVE_KEYS.test(key) ||
      CONFIRMATION_MASK_PATTERNS.MONEY_VALUE.test(value)
    ) {
      return CONFIRMATION_MASK_PATTERNS.PLACEHOLDER;
    }
    return value;
  };

  const metaItems = detailRows
    .filter(([k]) => {
      const normalized = k.toLowerCase();
      if (normalized === CONFIRMATION_ROW_KEY.TYPE || normalized === CONFIRMATION_ROW_KEY.AMOUNT) {
        return false;
      }
      if (
        showTransferFlow &&
        (normalized === ConfirmationRowLabel.ACCOUNT.toLowerCase() ||
          normalized === ConfirmationRowLabel.TO_ACCOUNT.toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .map(([key, value]) => ({
      key,
      label: formatConfirmationLabel(key),
      value: maskValue(key, value),
      fullWidth: key.toLowerCase() === CONFIRMATION_ROW_KEY.NOTES || value.length > 28,
    }));

  const noticeText = isReadOnly
    ? UI_COPY.WORKSPACES.READ_ONLY_BANNER
    : disabled
      ? UI_COPY.ADVISOR.CONFIRMATION.DEPENDENCY_NOTICE
      : statusLabel;

  const confirmLabel = isExecuting
    ? UI_COPY.ADVISOR.CONFIRMATION.CONFIRMING_ACTION
    : confirmation.editableParams?.length
      ? UI_COPY.ADVISOR.CONFIRMATION.CONFIRM_EDITED_ACTION
      : UI_COPY.ADVISOR.CONFIRMATION.CONFIRM_ACTION;

  return (
    <ActionCardShell
      title={card.title}
      icon={resolveCardIcon(txType)}
      tone={txType ? (TX_TONE_MAP[txType] ?? ActionCardTone.INFO) : ActionCardTone.NEUTRAL}
      status={resolveCardStatus(status, isExecuting)}
      statusLabel={!pending || isExecuting ? statusLabel : undefined}
      typeLabel={txType}
      heroValue={amountRow ? maskValue(amountRow[0], amountRow[1]) : undefined}
      footer={
        pending ? (
          <ActionCardFooter
            noticeText={noticeText}
            isErrorNotice={isReadOnly}
            confirmLabel={confirmLabel}
            cancelLabel={UI_COPY.ADVISOR.CONFIRMATION.CANCEL_ACTION}
            onConfirm={() =>
              onConfirm(
                confirmation.actionId,
                confirmation.tool,
                confirmation.editableParams?.length ? editedParams : undefined,
              )
            }
            onCancel={() => onReject(confirmation.actionId)}
            confirmDisabled={disabled || isReadOnly}
            cancelDisabled={disabled}
            isExecuting={isExecuting}
          />
        ) : undefined
      }
    >
      <ConfirmationEffectPreview effectRows={effectRows} maskValue={maskValue} />

      {showTransferFlow && fromAccountRow && toAccountRow && (
        <ActionCardFlow
          fromRoleLabel={ConfirmationRowLabel.ACCOUNT}
          fromValue={maskValue(fromAccountRow[0], fromAccountRow[1])}
          toRoleLabel={ConfirmationRowLabel.TO_ACCOUNT}
          toValue={maskValue(toAccountRow[0], toAccountRow[1])}
          centerLabel={amountRow ? maskValue(amountRow[0], amountRow[1]) : undefined}
        />
      )}

      {pending && confirmation.editableParams && confirmation.editableParams.length > 0 && (
        <EditableConfirmationParams
          params={confirmation.editableParams}
          values={editedParams}
          onChange={setEditedParams}
        />
      )}

      <ActionCardMetaGrid items={metaItems} />
    </ActionCardShell>
  );
}

function EditableConfirmationParams({
  params,
  values,
  onChange,
}: {
  params: AgentEditableParam[];
  values: Record<string, string | number | boolean>;
  onChange: (values: Record<string, string | number | boolean>) => void;
}) {
  return (
    <fieldset className="fn-confirm-card-editable-params">
      <legend>{UI_COPY.ADVISOR.CONFIRMATION.EDITABLE_PARAMS_LABEL}</legend>
      {params.map((param) => (
        <label key={param.key} className="fn-confirm-card-editable-param">
          <span>{param.label}</span>
          {param.type === "boolean" ? (
            <input
              type="checkbox"
              checked={Boolean(values[param.key])}
              onChange={(event) => onChange({ ...values, [param.key]: event.target.checked })}
            />
          ) : (
            <input
              type={param.type === "number" ? "number" : "text"}
              value={String(values[param.key] ?? "")}
              required={param.required}
              onChange={(event) =>
                onChange({
                  ...values,
                  [param.key]:
                    param.type === "number" && event.target.value !== ""
                      ? Number(event.target.value)
                      : event.target.value,
                })
              }
            />
          )}
        </label>
      ))}
    </fieldset>
  );
}
