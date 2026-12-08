"use client";

/**
 * @file apps/web/src/features/ai-advisor/components/AiAdvisorPage.tsx
 * @description FinAI Autonomous Advisor powered by @yuva-devlab/agent-ui.
 * @module @fin-ai/web/features/ai-advisor/components/AiAdvisorPage
 */

import { useCallback, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PanelRight } from "lucide-react";
import {
  AgentChat,
  AgentChatLayout,
  AgentChatSlot,
  AgentFeedbackRating,
  AgentMessageRole,
  type AgentChatMessageItem,
} from "@yuva-devlab/agent-ui";
import { Button, PageContainer, Show } from "@fin-ai/ui";
import {
  ContentType,
  DEVLAB_CONFIG,
  HttpHeader,
  STUDIO_ENDPOINTS,
  StudioProfileSlug,
} from "@fin-ai/shared-types";
import { STUDIO_URLS } from "@/lib/constants/studio.constants";
import { ReadOnlyWorkspaceBanner } from "@/components";
import {
  ADVISOR_CHAT_COPY,
  confirmAgentAction,
  rejectAgentAction,
  useStudioStarterPrompts,
} from "@/features/ai-advisor";
import { UI_COPY } from "@/lib/ui-copy";
import { useWorkspace } from "@/providers";
import { useAccounts } from "@/features/accounts/api/getAccounts";
import { AdvisorMobileContextSheet } from "./AdvisorMobileContextSheet";
import { ADVISOR_FEATURES, ADVISOR_MENTIONS } from "./advisor-chat.constants";
import { getFinaiAuthHeaders } from "./advisor-auth-headers";
import { createAdvisorThreadAdapter, toFinAiConfirmation } from "./advisor-thread-adapter";
import { RichConfirmationCard } from "./RichConfirmationCard";

/** Master AI Advisor page wrapping the reusable @yuva-devlab/agent-ui workspace. */
export function AiAdvisorPage() {
  const { isReadOnly } = useWorkspace();
  const queryClient = useQueryClient();
  const [contextOpen, setContextOpen] = useState(false);
  const { data: accounts } = useAccounts();
  const preferredCurrency = useMemo(() => {
    const defaultAccount = accounts?.find((a) => a.isDefault) ?? accounts?.[0];
    return defaultAccount?.currency || "INR";
  }, [accounts]);

  const handleConfirmAction = useCallback(
    async (
      actionId: string,
      approved: boolean,
      editedParams?: Record<string, string | number | boolean>,
      runId?: string,
      version?: number,
    ) => {
      if (runId) {
        const actionUrl = approved
          ? STUDIO_ENDPOINTS.GATEWAY.CONFIRM_ACTION(runId, actionId)
          : STUDIO_ENDPOINTS.GATEWAY.REJECT_ACTION(runId, actionId);
        const response = await fetch(`${STUDIO_URLS.GATEWAY}${actionUrl}`, {
          method: "POST",
          headers: {
            [HttpHeader.CONTENT_TYPE]: ContentType.JSON,
            ...getFinaiAuthHeaders(),
          },
          body: JSON.stringify({
            version,
            ...(approved && editedParams ? { editedParams } : {}),
          }),
        });
        if (!response.ok) {
          throw new Error(`Gateway action decision failed (${response.status})`);
        }
        if (approved) await queryClient.invalidateQueries();
        return;
      }

      if (approved) {
        if (isReadOnly) return;
        await confirmAgentAction(actionId, editedParams);
        await queryClient.invalidateQueries();
      } else {
        await rejectAgentAction(actionId);
      }
    },
    [isReadOnly, queryClient],
  );

  const transport = useMemo(
    () => ({
      streamUrl: `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.STREAM}`,
      reconnectUrl: (runId: string, afterSeq: number) =>
        `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.EVENTS(runId, afterSeq)}`,
      pauseUrl: (runId: string) => `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.PAUSE(runId)}`,
      resumeUrl: (runId: string) =>
        `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.RESUME(runId)}`,
      cancelUrl: (runId: string) =>
        `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.CANCEL(runId)}`,
      redirectUrl: (runId: string) =>
        `${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.REDIRECT(runId)}`,
      appSlug: DEVLAB_CONFIG.APP_ID,
      profileSlug: StudioProfileSlug.ADVISOR,
      headers: getFinaiAuthHeaders,
      buildBody: ({
        prompt,
        messages,
        threadId,
      }: {
        prompt: string;
        messages: Array<{ role: string; content: string }>;
        threadId?: string;
      }) => {
        const filteredMessages = messages
          .filter(
            (message) =>
              message.content.trim().length > 0 || message.role === AgentMessageRole.ASSISTANT,
          )
          .slice(-12);
        const currencyInstruction = {
          role: "system",
          content: `The user's configured currency is ${preferredCurrency}. Always format all monetary amounts in ${preferredCurrency} (for example, use ₹ and Indian numbering for INR; never default to $ or USD unless the user's configured currency is USD).`,
        };
        return {
          appSlug: DEVLAB_CONFIG.APP_ID,
          profileSlug: StudioProfileSlug.ADVISOR,
          prompt,
          messages: [currencyInstruction, ...filteredMessages],
          conversationId: threadId,
        };
      },
      onConfirmAction: handleConfirmAction,
    }),
    [handleConfirmAction, preferredCurrency],
  );

  const handleFeedback = useCallback(
    async (message: AgentChatMessageItem, rating: AgentFeedbackRating) => {
      if (!STUDIO_URLS.GATEWAY || !message.runId) return;
      await fetch(`${STUDIO_URLS.GATEWAY}${STUDIO_ENDPOINTS.GATEWAY.FEEDBACK(message.runId)}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getFinaiAuthHeaders(),
        },
        body: JSON.stringify({
          appSlug: DEVLAB_CONFIG.APP_ID,
          rating,
        }),
      });
    },
    [],
  );

  const threadAdapter = useMemo(() => createAdvisorThreadAdapter(), []);

  const starterPrompts = useStudioStarterPrompts();

  return (
    <PageContainer fillViewport>
      <div className="fn-agent-chat-shell">
        <Show when={isReadOnly}>
          <div className="fn-advisor-banner-wrap">
            <ReadOnlyWorkspaceBanner />
          </div>
        </Show>

        <AgentChat
          transport={transport}
          threadAdapter={threadAdapter}
          layout={AgentChatLayout.EMBEDDED}
          defaultSidebarOpen={false}
          features={ADVISOR_FEATURES}
          showSidebar
          showTraceInspector
          starterPrompts={starterPrompts}
          mentions={ADVISOR_MENTIONS}
          copy={ADVISOR_CHAT_COPY}
          onFeedback={handleFeedback}
          classNames={{ [AgentChatSlot.ROOT]: "fn-agent-chat-root" }}
          renderers={{
            renderConfirmation: (conf, onResolve) => (
              <RichConfirmationCard
                confirmation={toFinAiConfirmation(conf)}
                onConfirm={(actionId, _tool, editedParams) =>
                  onResolve(actionId, true, editedParams)
                }
                onReject={(actionId) => onResolve(actionId, false)}
              />
            ),
            renderHeaderActions: (sendMessage?: (prompt: string) => Promise<void>) => (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="fn-advisor-context-button"
                  aria-label={UI_COPY.ADVISOR.HEADER.CONTEXT_BUTTON}
                  title={UI_COPY.ADVISOR.HEADER.CONTEXT_BUTTON}
                  onClick={() => setContextOpen(true)}
                >
                  <PanelRight size={14} />
                  <span className="fn-advisor-context-button__label">
                    {UI_COPY.ADVISOR.HEADER.CONTEXT_BUTTON}
                  </span>
                </Button>
                <AdvisorMobileContextSheet
                  open={contextOpen}
                  onOpenChange={setContextOpen}
                  isStreaming={false}
                  quickActionsDisabled={!sendMessage}
                  streamingLabel={UI_COPY.ADVISOR.CONTEXT.STREAMING_DEFAULT}
                  pendingConfirmation={null}
                  onQuickAction={async (message) => {
                    if (!sendMessage) return;
                    await sendMessage(message);
                    setContextOpen(false);
                  }}
                />
              </>
            ),
          }}
        />
      </div>
    </PageContainer>
  );
}
