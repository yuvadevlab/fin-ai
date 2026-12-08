/**
 * @file apps/web/src/features/ai-advisor/components/advisor-thread-adapter.ts
 * @description Thread persistence adapter and confirmation mapper for FinAI Autonomous Advisor.
 * @module @fin-ai/web/features/ai-advisor/components/advisor-thread-adapter
 */

import type { AgentActivityPayload } from "@yuva-devlab/agent-protocol";
import { AgentCardType } from "@yuva-devlab/agent-protocol";
import {
  AgentApprovalState,
  AgentMessageRole,
  type AgentChatMessageItem,
  type AgentCompactionEvent,
  type AgentConfirmationState,
  type AgentPersistedMessageMetadata,
  type AgentThreadAdapter,
  type AgentToolCallState,
  type AgentTurnUsage,
} from "@yuva-devlab/agent-ui";
import { AgentConfirmationStatus, API_ENDPOINTS, MessageRole } from "@fin-ai/shared-types";
import {
  fetchConversationActions,
  removeCachedMessages,
  type AgentConfirmation,
  type AiConversation,
} from "@/features/ai-advisor";
import { apiClient } from "@/lib";

/** Maps a persisted or live AgentConfirmationState into FinAI's AgentConfirmation shape. */
export function toFinAiConfirmation(conf: AgentConfirmationState): AgentConfirmation {
  return {
    actionId: conf.actionId,
    tool: conf.tool,
    card: {
      type: conf.card.type as never,
      title: conf.card.title,
      rows: conf.card.rows,
    },
    status:
      conf.state === AgentApprovalState.ACCEPTED
        ? AgentConfirmationStatus.EXECUTED
        : conf.state === AgentApprovalState.REJECTED
          ? AgentConfirmationStatus.REJECTED
          : AgentConfirmationStatus.PENDING,
  };
}

/** Creates the AgentThreadAdapter backed by FinAI conversation and action endpoints. */
export function createAdvisorThreadAdapter(): AgentThreadAdapter {
  return {
    listThreads: async () => {
      const list = await apiClient.get<AiConversation[]>(API_ENDPOINTS.AI.CONVERSATIONS);
      return list.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt }));
    },
    loadThread: async (threadId: string) => {
      const [convo, actions] = await Promise.all([
        apiClient.get<AiConversation>(API_ENDPOINTS.AI.CONVERSATION(threadId)),
        fetchConversationActions(threadId).catch(() => []),
      ]);
      const mapped: AgentChatMessageItem[] = (convo.messages ?? []).map((m) => {
        const meta = m.metadata as
          | {
              usage?: AgentTurnUsage;
              compactions?: AgentCompactionEvent[];
              activities?: AgentActivityPayload[];
              toolCalls?: AgentToolCallState[];
            }
          | null
          | undefined;
        return {
          id: m.id,
          role: m.role === MessageRole.USER ? AgentMessageRole.USER : AgentMessageRole.ASSISTANT,
          content: m.content,
          ...(meta?.usage ? { usage: meta.usage } : {}),
          ...(meta?.compactions?.length ? { compactions: meta.compactions } : {}),
          ...(meta?.activities?.length ? { activities: meta.activities } : {}),
          ...(meta?.toolCalls?.length ? { toolCalls: meta.toolCalls } : {}),
          createdAt: m.createdAt,
        };
      });
      const assistantTurns = mapped.filter((m) => m.role === AgentMessageRole.ASSISTANT);
      if (actions.length > 0) {
        const lastMsg = mapped[mapped.length - 1];
        const lastAssistant = assistantTurns[assistantTurns.length - 1];
        const lastAssistantTime = lastAssistant?.createdAt
          ? new Date(lastAssistant.createdAt).getTime()
          : 0;
        let trailingAssistant: AgentChatMessageItem | null = null;

        actions.forEach((a, idx) => {
          const conf = {
            actionId: a.actionId,
            tool: a.tool,
            card: { type: AgentCardType.CONFIRMATION, title: a.card.title, rows: a.card.rows },
            state:
              a.status === AgentConfirmationStatus.EXECUTED
                ? AgentApprovalState.ACCEPTED
                : a.status === AgentConfirmationStatus.REJECTED
                  ? AgentApprovalState.REJECTED
                  : AgentApprovalState.REQUESTED,
          };
          const actionTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const belongsToTrailingUserTurn =
            assistantTurns.length === 0 ||
            (lastMsg?.role === AgentMessageRole.USER &&
              (!actionTime || !lastAssistantTime || actionTime > lastAssistantTime));

          if (belongsToTrailingUserTurn) {
            if (!trailingAssistant) {
              const syntheticTurn: AgentChatMessageItem = {
                id: `action-turn-${a.actionId}`,
                role: AgentMessageRole.ASSISTANT,
                content: "",
                createdAt: a.createdAt ?? new Date().toISOString(),
                confirmations: [],
              };
              trailingAssistant = syntheticTurn;
              mapped.push(syntheticTurn);
            }
            trailingAssistant.confirmations = [...(trailingAssistant.confirmations ?? []), conf];
            return;
          }

          const targetTurn = assistantTurns[Math.min(idx, assistantTurns.length - 1)]!;
          targetTurn.confirmations = [...(targetTurn.confirmations ?? []), conf];
        });
      }
      return mapped;
    },
    createThread: async (title: string) => {
      const created = await apiClient.post<AiConversation>(API_ENDPOINTS.AI.CONVERSATIONS, {
        title,
      });
      return {
        id: created.id,
        title: created.title,
        updatedAt: created.updatedAt,
      };
    },
    saveMessage: async (
      threadId: string,
      message: {
        role: AgentMessageRole;
        content: string;
        metadata?: AgentPersistedMessageMetadata;
      },
    ) => {
      await apiClient.post(API_ENDPOINTS.AI.CONVERSATION_MESSAGES(threadId), message);
    },
    deleteThread: async (threadId: string) => {
      removeCachedMessages(threadId);
      await apiClient.delete<{ success: boolean }>(API_ENDPOINTS.AI.CONVERSATION(threadId));
    },
  };
}
