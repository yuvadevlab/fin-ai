import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import { parseBulkRows } from "./parseBulkRows";

interface ActionOutcomeInput {
  tool: string;
  status: AgentConfirmationStatus;
  card: { rows?: [string, string][] };
  result?: unknown;
}

/** Formats durable action results for model history without including unexecuted bulk items. */
export function buildActionOutcomeSummary(action: ActionOutcomeInput): string | undefined {
  const parsed = parseBulkRows(action.card.rows ?? []);
  const result = asRecord(action.result);
  const executedIndices = getIndices(result?.executedIndices);
  const cancelledIndices = getIndices(result?.cancelledIndices);
  const hasBulkState =
    Array.isArray(result?.executedIndices) || Array.isArray(result?.cancelledIndices);
  const recordedItems =
    hasBulkState || action.status !== AgentConfirmationStatus.EXECUTED
      ? parsed.items.filter((item) => executedIndices.includes(item.index))
      : parsed.items;

  if (recordedItems.length > 0) {
    const itemDetails = recordedItems
      .map((item) =>
        [item.amount, item.notes || item.category, item.date && `on ${item.date}`]
          .filter(Boolean)
          .join(" "),
      )
      .join(", ");
    const cancelled =
      cancelledIndices.length > 0 ? `; ${cancelledIndices.length} rejected by user` : "";
    return `[Action Outcome: ${action.tool} EXECUTED (${recordedItems.length} item${recordedItems.length === 1 ? "" : "s"} recorded: ${itemDetails}${cancelled}). Do not recreate recorded items unless explicitly requested.]`;
  }

  if (action.status === AgentConfirmationStatus.REJECTED) {
    return `[Action Outcome: ${action.tool} REJECTED by user.]`;
  }
  if (action.status === AgentConfirmationStatus.FAILED) {
    return `[Action Outcome: ${action.tool} FAILED; no items were recorded.]`;
  }
  return undefined;
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : undefined;
}

function getIndices(value: unknown): number[] {
  return Array.isArray(value)
    ? value.filter((index): index is number => Number.isInteger(index) && index >= 0)
    : [];
}
