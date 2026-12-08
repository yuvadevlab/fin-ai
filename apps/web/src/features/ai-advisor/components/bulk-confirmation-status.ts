import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import type { AgentConfirmation } from "../api/agentTypes";
import type { BulkTransactionItem } from "../utils/parseBulkRows";

const getValidIndices = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((index): index is number => Number.isInteger(index) && index >= 0)
    : [];

export function getBulkItemStatusResolver(
  confirmation: Pick<AgentConfirmation, "result" | "status">,
  items: BulkTransactionItem[],
  localStatuses: Record<number, AgentConfirmationStatus>,
): (index: number) => AgentConfirmationStatus {
  const persistedResult =
    confirmation.result && typeof confirmation.result === "object"
      ? (confirmation.result as {
          executedIndices?: unknown;
          cancelledIndices?: unknown;
        })
      : undefined;
  const hasPersistedResults =
    Array.isArray(persistedResult?.executedIndices) ||
    Array.isArray(persistedResult?.cancelledIndices);
  const executedIndices = getValidIndices(persistedResult?.executedIndices);
  const cancelledIndices = getValidIndices(persistedResult?.cancelledIndices);

  return (index) => {
    const localStatus = localStatuses[index];
    if (localStatus) return localStatus;
    const itemIndex = items[index]?.index ?? index;
    if (hasPersistedResults) {
      if (executedIndices.includes(itemIndex)) return AgentConfirmationStatus.EXECUTED;
      if (cancelledIndices.includes(itemIndex)) return AgentConfirmationStatus.REJECTED;
      return AgentConfirmationStatus.PENDING;
    }
    if (confirmation.status === AgentConfirmationStatus.EXECUTED)
      return AgentConfirmationStatus.EXECUTED;
    if (confirmation.status === AgentConfirmationStatus.REJECTED)
      return AgentConfirmationStatus.REJECTED;
    return AgentConfirmationStatus.PENDING;
  };
}
