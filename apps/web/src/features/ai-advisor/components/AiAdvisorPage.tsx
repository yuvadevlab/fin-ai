"use client";

/**
 * @file apps/web/src/features/ai-advisor/components/AiAdvisorPage.tsx
 * @description FinAI Autonomous Advisor powered by @yuva-devlab/agent-ui.
 * @module @fin-ai/web/features/ai-advisor/components/AiAdvisorPage
 */

import { useCallback, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PanelRight } from "lucide-react";
import { AgentCardType } from "@yuva-devlab/agent-protocol";
import {
  AgentApprovalState,
  AgentChat,
  AgentChatLayout,
  AgentChatSlot,
  AgentFeedbackRating,
  AgentMessageRole,
  AgentStreamViewMode,
  type AgentChatMessageItem,
  type AgentThreadAdapter,
} from "@yuva-devlab/agent-ui";
import { Button, PageContainer } from "@fin-ai/ui";
import {
  AgentConfirmationStatus,
  API_ENDPOINTS,
  MessageRole,
  StorageKey,
} from "@fin-ai/shared-types";
import { ReadOnlyWorkspaceBanner } from "@/components";
import {
  ADVISOR_CHAT_COPY,
  confirmAgentAction,
  fetchConversationActions,
  rejectAgentAction,
  removeCachedMessages,
  useStudioStarterPrompts,
  type AiConversation,
} from "@/features/ai-advisor";
import { apiClient } from "@/lib";
import { UI_COPY } from "@/lib/ui-copy";
import { useWorkspace } from "@/providers";
import { AdvisorMobileContextSheet } from "./AdvisorMobileContextSheet";

const STUDIO_GATEWAY_URL = process.env.NEXT_PUBLIC_STUDIO_GATEWAY_URL?.replace(/\/+$/, "") ?? "";

const GatewayPath = {
  STREAM: "/api/v1/gateway/runs/stream",
  EVENTS: (runId: string, afterSeq: number) =>
    `/api/v1/gateway/runs/${encodeURIComponent(runId)}/events?afterSeq=${afterSeq}`,
  PAUSE: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/pause`,
  RESUME: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/resume`,
  CANCEL: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/cancel`,
  REDIRECT: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/redirect`,
  FEEDBACK: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/feedback`,
} as const;

const ADVISOR_FEATURES = {
  streamViewMode: AgentStreamViewMode.COMPACT,
  showReasoning: true,
  showTimeline: true,
  showToolDetails: true,
  showUsage: true,
  showLiveTokens: true,
  showFinalUsage: false,
  showCost: false,
  showContextInspector: false,
  showFollowUps: true,
  allowParamEdit: true,
  allowBackgroundRecovery: true,
  showDiagnostics: false,
} as const;

function getFinaiAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const headers: Record<string, string> = {};
  const token =
    localStorage.getItem(StorageKey.TOKEN) ||
    localStorage.getItem(StorageKey.DEVLAB_ACCESS_TOKEN) ||
    localStorage.getItem(StorageKey.DEVLAB_AUTH_TOKEN);
  if (token) headers.Authorization = `Bearer ${token}`;
  const workspaceId = localStorage.getItem(StorageKey.WORKSPACE_ID);
  if (workspaceId) headers["x-workspace-id"] = workspaceId;
  return headers;
}

/** Master AI Advisor page wrapping the reusable @yuva-devlab/agent-ui workspace. */
export function AiAdvisorPage() {
  const { isReadOnly } = useWorkspace();
  const queryClient = useQueryClient();
  const [contextOpen, setContextOpen] = useState(false);

  const handleConfirmAction = useCallback(
    async (
      actionId: string,
      approved: boolean,
      _editedParams?: Record<string, string | number | boolean>,
    ) => {
      if (approved) {
        if (isReadOnly) return;
        await confirmAgentAction(actionId);
        await queryClient.invalidateQueries();
      } else {
        await rejectAgentAction(actionId);
      }
    },
    [isReadOnly, queryClient],
  );

  const transport = useMemo(
    () => ({
      streamUrl: `${STUDIO_GATEWAY_URL}${GatewayPath.STREAM}`,
      reconnectUrl: (runId: string, afterSeq: number) =>
        `${STUDIO_GATEWAY_URL}${GatewayPath.EVENTS(runId, afterSeq)}`,
      pauseUrl: (runId: string) => `${STUDIO_GATEWAY_URL}${GatewayPath.PAUSE(runId)}`,
      resumeUrl: (runId: string) => `${STUDIO_GATEWAY_URL}${GatewayPath.RESUME(runId)}`,
      cancelUrl: (runId: string) => `${STUDIO_GATEWAY_URL}${GatewayPath.CANCEL(runId)}`,
      redirectUrl: (runId: string) => `${STUDIO_GATEWAY_URL}${GatewayPath.REDIRECT(runId)}`,
      appSlug: "fin-ai",
      profileSlug: "finai-advisor",
      headers: getFinaiAuthHeaders,
      buildBody: ({
        prompt,
        messages,
        threadId,
      }: {
        prompt: string;
        messages: Array<{ role: string; content: string }>;
        threadId?: string;
      }) => ({
        appSlug: "fin-ai",
        profileSlug: "finai-advisor",
        prompt,
        messages: messages.filter((m) => m.content.trim().length > 0).slice(-12),
        conversationId: threadId,
      }),
      onConfirmAction: handleConfirmAction,
    }),
    [handleConfirmAction],
  );

  const handleFeedback = useCallback(
    async (message: AgentChatMessageItem, rating: AgentFeedbackRating) => {
      if (!STUDIO_GATEWAY_URL || !message.runId) return;
      await fetch(`${STUDIO_GATEWAY_URL}${GatewayPath.FEEDBACK(message.runId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getFinaiAuthHeaders(),
        },
        body: JSON.stringify({
          appSlug: "fin-ai",
          rating,
        }),
      });
    },
    [],
  );

  const threadAdapter = useMemo<AgentThreadAdapter>(
    () => ({
      listThreads: async () => {
        const list = await apiClient.get<AiConversation[]>(API_ENDPOINTS.AI.CONVERSATIONS);
        return list.map((c) => ({ id: c.id, title: c.title, updatedAt: c.updatedAt }));
      },
      loadThread: async (threadId: string) => {
        const [convo, actions] = await Promise.all([
          apiClient.get<AiConversation>(API_ENDPOINTS.AI.CONVERSATION(threadId)),
          fetchConversationActions(threadId).catch(() => []),
        ]);
        const mapped: AgentChatMessageItem[] = (convo.messages ?? []).map((m) => ({
          id: m.id,
          role: m.role === MessageRole.USER ? AgentMessageRole.USER : AgentMessageRole.ASSISTANT,
          content: m.content,
          createdAt: m.createdAt,
        }));
        const lastAssistant = [...mapped]
          .reverse()
          .find((m) => m.role === AgentMessageRole.ASSISTANT);
        if (lastAssistant && actions.length > 0) {
          lastAssistant.confirmations = actions.map((a) => ({
            actionId: a.actionId,
            tool: a.tool,
            card: { type: AgentCardType.CONFIRMATION, title: a.card.title, rows: a.card.rows },
            state:
              a.status === AgentConfirmationStatus.EXECUTED
                ? AgentApprovalState.ACCEPTED
                : a.status === AgentConfirmationStatus.REJECTED
                  ? AgentApprovalState.REJECTED
                  : AgentApprovalState.REQUESTED,
          }));
        }
        return mapped;
      },
      deleteThread: async (threadId: string) => {
        removeCachedMessages(threadId);
        await apiClient.delete<{ success: boolean }>(API_ENDPOINTS.AI.CONVERSATION(threadId));
      },
    }),
    [],
  );

  const starterPrompts = useStudioStarterPrompts();

  return (
    <PageContainer fillViewport>
      <div className="fn-agent-chat-shell">
        {isReadOnly && (
          <div className="fn-advisor-banner-wrap">
            <ReadOnlyWorkspaceBanner />
          </div>
        )}

        <AgentChat
          transport={transport}
          threadAdapter={threadAdapter}
          layout={AgentChatLayout.EMBEDDED}
          features={ADVISOR_FEATURES}
          showSidebar
          showTraceInspector
          starterPrompts={starterPrompts}
          copy={ADVISOR_CHAT_COPY}
          onFeedback={handleFeedback}
          classNames={{ [AgentChatSlot.ROOT]: "fn-agent-chat-root" }}
          renderers={{
            renderHeaderActions: () => (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setContextOpen(true)}
              >
                <PanelRight size={14} /> {UI_COPY.ADVISOR.HEADER.CONTEXT_BUTTON}
              </Button>
            ),
          }}
        />
      </div>

      <AdvisorMobileContextSheet
        open={contextOpen}
        onOpenChange={setContextOpen}
        isStreaming={false}
        streamingLabel={UI_COPY.ADVISOR.CONTEXT.STREAMING_DEFAULT}
        pendingConfirmation={null}
        onQuickAction={async () => {
          setContextOpen(false);
        }}
      />
    </PageContainer>
  );
}
