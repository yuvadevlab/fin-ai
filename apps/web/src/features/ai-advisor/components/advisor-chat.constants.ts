/**
 * @file apps/web/src/features/ai-advisor/components/advisor-chat.constants.ts
 * @description Static AgentChat configuration for FinAI's advisor.
 * @module @fin-ai/web/features/ai-advisor/components/advisor-chat-constants
 */

import { AgentStreamViewMode, type AgentMentionItem } from "@yuva-devlab/agent-ui";

/** Advisor mentions available in the prompt composer. */
export const ADVISOR_MENTIONS: AgentMentionItem[] = [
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
  {
    id: "goals",
    label: "goals",
    category: "FinAI",
    description: "Savings goals & milestones",
  },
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

/** Feature switches for the advisor chat UI. */
export const ADVISOR_FEATURES = {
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
