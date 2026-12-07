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
  AgentStreamViewMode,
  type AgentChatMessageItem,
  type AgentMentionItem,
} from "@yuva-devlab/agent-ui";
import { Button, PageContainer } from "@fin-ai/ui";
import { Show } from "@yuva-devlab/ui";
import {
  DEVLAB_CONFIG,
  STUDIO_ENDPOINTS,
  StorageKey,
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
import { createAdvisorThreadAdapter, toFinAiConfirmation } from "./advisor-thread-adapter";
import { RichConfirmationCard } from "./RichConfirmationCard";

const ADVISOR_MENTIONS: AgentMentionItem[] = [
  {
    id: "accounts",
    label: "accounts",
    category: "FinAI",
    description: "Account balances & cash flow",
  },
  {
    id: "budgets",
    label: "budgets",
    category: "FinAI",
    description: "Monthly spending limits & utilization",
  },
  { id: "goals", label: "goals", category: "FinAI", description: "Savings goals & milestones" },
  {
    id: "transactions",
    label: "transactions",
    category: "FinAI",
    description: "Recent transactions & categories",
  },
  {
    id: "investments",
    label: "investments",
    category: "FinAI",
    description: "Portfolio holdings & returns",
  },
];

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
  const { data: accounts } = useAccounts();
  const preferredCurrency = useMemo(() => {
    const defaultAccount = accounts?.find((a) => a.isDefault) ?? accounts?.[0];
    return defaultAccount?.currency || "INR";
  }, [accounts]);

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
        const filteredMessages = messages.filter((m) => m.content.trim().length > 0).slice(-12);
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
                onConfirm={(actionId) => onResolve(actionId, true)}
                onReject={(actionId) => onResolve(actionId, false)}
              />
            ),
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
