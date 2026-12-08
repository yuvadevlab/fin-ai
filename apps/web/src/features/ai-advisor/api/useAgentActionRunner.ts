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
  resolveApprovalActivity(actionId: string, patch: Partial<AgentActivity>): void;
}

export function useAgentActionRunner({
  updateConfirmationStatus,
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
        const res = await confirmAgentAction(actionId, itemIndex);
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
    [isReadOnly, executingActionId, queryClient, updateConfirmationStatus, resolveApprovalActivity],
  );

  const rejectAction = useCallback(
    async (actionId: string, itemIndex?: number) => {
      const lockKey = itemIndex !== undefined ? `${actionId}:${itemIndex}` : actionId;
      if (executingActionId) return;
      setExecutingActionId(lockKey);
      try {
        const res = await rejectAgentAction(actionId, itemIndex);
        if (itemIndex === undefined || res.allCompleted) {
          updateConfirmationStatus(actionId, AgentConfirmationStatus.REJECTED);
          resolveApprovalActivity(actionId, {
            status: AgentActivityStatus.SUCCESS,
            summary: "Action rejected",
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
    [executingActionId, updateConfirmationStatus, resolveApprovalActivity],
  );

  return { executingActionId, confirmAction, rejectAction };
}
