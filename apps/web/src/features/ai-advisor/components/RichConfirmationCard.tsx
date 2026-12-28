"use client";

import { useState } from "react";
import { Check, Loader2, ShieldAlert, X } from "lucide-react";
import { Button, Text, cn } from "@fin-ai/ui";
import { usePrivacyMode } from "@/hooks";
import { useWorkspace } from "@/providers";
import type { AgentConfirmation } from "../api/agentTypes";
import { AgentCardType, AgentConfirmationStatus, AgentToolName } from "@fin-ai/shared-types";
import { partitionRows } from "../utils/partitionRows";
import { formatConfirmationLabel } from "../utils/confirmationDisplay";
import { getTransactionTypeAccent, STATUS_META } from "../utils/confirmationCardStyles";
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

/**
 * Rich confirmation card for single agent-proposed write action.
 * Supports transaction-type accents (destructive for expense, primary for income, etc.).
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
  const meta = isExecuting
    ? {
        label: UI_COPY.ADVISOR.CONFIRMATION_STATUS.EXECUTING,
        className: "fn-confirm-card-status-badge--executing",
      }
    : STATUS_META[status];

  const { effectRows, detailRows } = partitionRows(card.rows ?? []);
  const typeAccent = getTransactionTypeAccent(card.rows);

  const SENSITIVE_KEYS =
    /account|balance|amount|limit|salary|income|net\s*worth|total|value|price/i;
  const MONEY_PATTERN = /^[\u20b9$\u20ac\u00a3]|\d[,.]\d/;
  const maskValue = (key: string, value: string): string => {
    if (!isPrivacyMode) return value;
    if (SENSITIVE_KEYS.test(key) || MONEY_PATTERN.test(value))
      return "\u2022\u2022\u2022\u2022\u2022\u2022";
    return value;
  };

  return (
    <div className={cn("fn-confirm-card", typeAccent?.border)}>
      {/* Header */}
      <div className="fn-confirm-card-header">
        <ShieldAlert
          size={16}
          className={cn("fn-confirm-card-icon", typeAccent?.icon)}
          aria-hidden="true"
        />
        <Text className="fn-confirm-card-title">{card.title}</Text>
        <span className={cn("fn-confirm-card-status-badge", meta.className)}>
          {isExecuting ? (
            <Loader2 className="fn-confirm-loader" />
          ) : pending ? (
            <span className="fn-confirm-pulse-dot" />
          ) : null}
          {meta.label}
        </span>
      </div>

      <ConfirmationEffectPreview effectRows={effectRows} maskValue={maskValue} />

      {pending && confirmation.editableParams && confirmation.editableParams.length > 0 && (
        <EditableConfirmationParams
          params={confirmation.editableParams}
          values={editedParams}
          onChange={setEditedParams}
        />
      )}

      {/* Detail rows */}
      {detailRows.length > 0 && (
        <div className="fn-confirm-card-details">
          {detailRows.map(([key, value]) => {
            const isTypeKey = key.toLowerCase() === "type";
            return (
              <div key={key} className="fn-confirm-card-row">
                <span className="fn-confirm-card-key">{formatConfirmationLabel(key)}</span>
                {isTypeKey && typeAccent ? (
                  <span className={cn("fn-confirm-card-type-badge", typeAccent.badge)}>
                    {value}
                  </span>
                ) : (
                  <span className="fn-confirm-card-val">{maskValue(key, value)}</span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Actions — only while pending */}
      {pending && (
        <div className="fn-confirm-card-actions">
          {isReadOnly ? (
            <Text className="fn-confirm-card-notice fn-confirm-card-notice--error">
              {UI_COPY.WORKSPACES.READ_ONLY_BANNER}
            </Text>
          ) : disabled ? (
            <Text className="fn-confirm-card-notice">
              {UI_COPY.ADVISOR.CONFIRMATION.DEPENDENCY_NOTICE}
            </Text>
          ) : (
            <Text className="fn-confirm-card-notice">
              {UI_COPY.ADVISOR.CONFIRMATION.PENDING_NOTICE}
            </Text>
          )}
          <div className="fn-confirm-card-btn-group">
            <Button
              size="sm"
              className="fn-confirm-btn"
              disabled={disabled || isExecuting || isReadOnly}
              onClick={() =>
                onConfirm(
                  confirmation.actionId,
                  confirmation.tool,
                  confirmation.editableParams?.length ? editedParams : undefined,
                )
              }
            >
              {isExecuting ? (
                <>
                  <Loader2 className="fn-icon-sm fn-icon-spin" />
                  {UI_COPY.ADVISOR.CONFIRMATION.CONFIRMING_ACTION}
                </>
              ) : (
                <>
                  <Check className="fn-icon-sm" />
                  {confirmation.editableParams?.length
                    ? UI_COPY.ADVISOR.CONFIRMATION.CONFIRM_EDITED_ACTION
                    : UI_COPY.ADVISOR.CONFIRMATION.CONFIRM_ACTION}
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="fn-confirm-btn"
              disabled={disabled || isExecuting}
              onClick={() => onReject(confirmation.actionId)}
            >
              <X className="fn-icon-sm" />
              {UI_COPY.ADVISOR.CONFIRMATION.CANCEL_ACTION}
            </Button>
          </div>
        </div>
      )}
    </div>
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
