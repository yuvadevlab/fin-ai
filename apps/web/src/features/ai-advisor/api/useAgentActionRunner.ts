"use client";

import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AgentActivityStatus, AgentConfirmationStatus, QUERY_KEYS } from "@fin-ai/shared-types";
import { toast } from "@fin-ai/ui";
import { useWorkspace } from "@/providers";
import { UI_COPY } from "@/lib/ui-copy";
import { confirmAgentAction, rejectAgentAction } from "./agentActions";
import { invalidateForAgentTool } from "./agentInvalidationMap";
import type {
  AgentActivity,
  AgentConfirmationStatus as AgentConfirmationStatusType,
} from "./agentTypes";

/**
 * Owns the confirm/reject lifecycle for agent-proposed write actions.
 *
 * Extraction target for the 250-line rule: `useAgentChat` was approaching the
 * cap, so the action-buttons flow (HTTP call + local card/step resolution +
 * cache invalidation) lives here as a focused hook.
 */
interface ActionRunnerDeps {
  updateConfirmationStatus(actionId: string, status: AgentConfirmationStatusType): void;
  updateConfirmationResult(actionId: string, result: unknown): void;
  resolveApprovalActivity(actionId: string, patch: Partial<AgentActivity>): void;
}

export function useAgentActionRunner({
  updateConfirmationStatus,
  updateConfirmationResult,
  resolveApprovalActivity,
}: ActionRunnerDeps) {
  const queryClient = useQueryClient();
  const { isReadOnly } = useWorkspace();
  const [executingActionId, setExecutingActionId] = useState<string | null>(null);

  const confirmAction = useCallback(
    async (actionId: string, tool: string, itemIndex?: number) => {
      if (isReadOnly) {
        toast.error(UI_COPY.WORKSPACES.READ_ONLY_BANNER);
        return;
      }
      const lockKey = itemIndex !== undefined ? `${actionId}:${itemIndex}` : actionId;
      if (executingActionId) return;
      setExecutingActionId(lockKey);
      try {
        const res = await confirmAgentAction(actionId, undefined, itemIndex);
        if (res.action?.result !== undefined) {
          updateConfirmationResult(actionId, res.action.result);
        }
        if (itemIndex === undefined || res.allCompleted) {
          updateConfirmationStatus(actionId, AgentConfirmationStatus.EXECUTED);
          resolveApprovalActivity(actionId, {
            status: AgentActivityStatus.SUCCESS,
            summary: "Action completed",
          });
        }
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.AI.CONVERSATIONS });
        invalidateForAgentTool(queryClient, tool);
        return res;
      } catch (err) {
        if (itemIndex === undefined) {
          updateConfirmationStatus(actionId, AgentConfirmationStatus.FAILED);
          resolveApprovalActivity(actionId, {
            status: AgentActivityStatus.ERROR,
            summary: "Action failed",
          });
        }
        throw err;
      } finally {
        setExecutingActionId(null);
      }
    },
    [
      isReadOnly,
      executingActionId,
      queryClient,
      updateConfirmationStatus,
      updateConfirmationResult,
      resolveApprovalActivity,
    ],
  );

  const rejectAction = useCallback(
    async (actionId: string, itemIndex?: number) => {
      const lockKey = itemIndex !== undefined ? `${actionId}:${itemIndex}` : actionId;
      if (executingActionId) return;
      setExecutingActionId(lockKey);
      try {
        const res = await rejectAgentAction(actionId, itemIndex);
        if (res.action?.result !== undefined) {
          updateConfirmationResult(actionId, res.action.result);
        }
        if (itemIndex === undefined || res.allCompleted) {
          const executedIndices = getExecutedIndices(res.action?.result);
          const finalStatus =
            executedIndices.length > 0
              ? AgentConfirmationStatus.EXECUTED
              : AgentConfirmationStatus.REJECTED;
          updateConfirmationStatus(actionId, finalStatus);
          resolveApprovalActivity(actionId, {
            status: AgentActivityStatus.SUCCESS,
            summary:
              finalStatus === AgentConfirmationStatus.EXECUTED
                ? "Remaining items rejected"
                : "Action rejected",
          });
        }
        return res;
      } catch (err) {
        if (itemIndex === undefined) {
          updateConfirmationStatus(actionId, AgentConfirmationStatus.FAILED);
          resolveApprovalActivity(actionId, {
            status: AgentActivityStatus.ERROR,
            summary: "Action failed",
          });
        }
        throw err;
      } finally {
        setExecutingActionId(null);
      }
    },
    [
      executingActionId,
      updateConfirmationStatus,
      updateConfirmationResult,
      resolveApprovalActivity,
    ],
  );

  return { executingActionId, confirmAction, rejectAction };
}

function getExecutedIndices(result: unknown): number[] {
  if (!result || typeof result !== "object" || !("executedIndices" in result)) return [];
  const indices = (result as { executedIndices?: unknown }).executedIndices;
  return Array.isArray(indices)
    ? indices.filter((index): index is number => Number.isInteger(index) && index >= 0)
    : [];
}
