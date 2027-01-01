/**
 * @file apps/api/src/modules/agent/services/tool-intent-filter.ts
 * @description Intent-based tool subsetting and snapshot sizing to cut per-turn LLM token usage.
 */

import type { LlmMessage } from "@fin-ai/ai-engine";
import type { AgentTool } from "../agent.types";

const BROAD_OVERVIEW_PATTERN =
  /\b(overview|summary|audit|health|score|report|insight|advice|recommend|how am i|net worth|everything|all accounts|portfolio)\b/i;

const DOMAIN_PREFIX_RULES: ReadonlyArray<{ pattern: RegExp; prefixes: string[] }> = [
  { pattern: /\b(budget|budgets|limit)\b/i, prefixes: ["budgets."] },
  { pattern: /\b(goal|goals|target|milestone)\b/i, prefixes: ["goals."] },
  {
    pattern: /\b(invest|investment|investments|stock|stocks|mutual|sip|equity|etf|gold|fd)\b/i,
    prefixes: ["investments."],
  },
  { pattern: /\b(loan|loans|emi|debt|borrow|lent)\b/i, prefixes: ["loans."] },
  {
    pattern:
      /\b(spend|spending|analytics|cashflow|trend|compare|breakdown|last month|this month|search)\b/i,
    prefixes: ["analytics.", "search."],
  },
  { pattern: /\b(account|accounts|card|bank|wallet|balance)\b/i, prefixes: ["accounts."] },
  { pattern: /\b(categor|category|categories)\b/i, prefixes: ["categories."] },
  { pattern: /\b(notif|notification|notifications|alert|alerts)\b/i, prefixes: ["notifications."] },
  { pattern: /\b(workspace|member|members|invite)\b/i, prefixes: ["workspaces."] },
  { pattern: /\b(profile|currency|default account|preference|setting)\b/i, prefixes: ["users."] },
];

const CORE_TX_PREFIXES = [
  "transactions.",
  "accounts.list",
  "categories.list",
  "categories.resolve",
];

export interface TurnIntentSelection {
  allowedToolNames?: ReadonlySet<string>;
  isLightweightTxTurn: boolean;
}

/**
 * Selects the minimal tool subset needed for the active user turn while
 * falling back to the full catalog on broad advisory queries.
 */
export function selectToolsForTurn(
  allTools: AgentTool[],
  history: LlmMessage[],
  pendingTool?: string,
): TurnIntentSelection {
  const recentUserText = history
    .filter((m) => m.role === "user")
    .slice(-2)
    .map((m) => m.content)
    .join(" ")
    .trim();

  if (!recentUserText || BROAD_OVERVIEW_PATTERN.test(recentUserText)) {
    return { allowedToolNames: undefined, isLightweightTxTurn: false };
  }

  const prefixes = new Set<string>(CORE_TX_PREFIXES);
  if (pendingTool) prefixes.add(pendingTool);

  let hasNonTxDomain = false;
  for (const rule of DOMAIN_PREFIX_RULES) {
    if (rule.pattern.test(recentUserText)) {
      hasNonTxDomain = true;
      for (const prefix of rule.prefixes) {
        prefixes.add(prefix);
      }
    }
  }

  const allowed = new Set<string>();
  for (const tool of allTools) {
    for (const prefix of prefixes) {
      if (tool.name === prefix || tool.name.startsWith(prefix)) {
        allowed.add(tool.name);
        break;
      }
    }
  }

  if (allowed.size === 0) {
    return { allowedToolNames: undefined, isLightweightTxTurn: false };
  }

  return {
    allowedToolNames: allowed,
    isLightweightTxTurn: !hasNonTxDomain,
  };
}
