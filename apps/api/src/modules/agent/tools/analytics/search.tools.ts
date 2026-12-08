import { z } from "zod";
import { defineTool } from "../../tool-factory";
import type { SearchService } from "@/modules/search/search.service";
import {
  AGENT_TOOL_LIMITS,
  AgentToolName,
  ToolAccessLevel,
  ToolConfirmationType,
} from "@fin-ai/shared-types";
import { AGENT_TOOL_DESCRIPTIONS, AGENT_TOOL_LABELS } from "@fin-ai/ai-engine";

/**
 * Cross-entity search — also the entity resolver behind vague references:
 * when the user says "my HDFC account" or "the electricity bill", the model
 * calls this first and uses the returned IDs in subsequent tool inputs.
 */
export function createSearchTools(searchService: SearchService) {
  return [
    defineTool({
      name: AgentToolName.SEARCH_EVERYTHING,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.SEARCH_EVERYTHING],
      access: ToolAccessLevel.READ,
      confirmation: ToolConfirmationType.NONE,
      label: AGENT_TOOL_LABELS[AgentToolName.SEARCH_EVERYTHING],
      schema: z.object({
        query: z.string(),
        page: z.number().int().positive().default(1),
        pageSize: z.number().int().positive().default(AGENT_TOOL_LIMITS.DEFAULT_PAGE_SIZE),
      }),
      execute: async (input, ctx) => {
        const pageSize = Math.min(input.pageSize, AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE);
        const results = await searchService.search(
          ctx.userId,
          input.query,
          ctx.workspaceId,
          ctx.memberUserIds,
          { page: input.page, pageSize },
        );
        const totals = results.totals ?? {
          transactions: results.transactions.length,
          accounts: results.accounts.length,
          goals: results.goals.length,
        };
        const searchResults = {
          transactions: results.transactions,
          accounts: results.accounts,
          goals: results.goals,
        };
        const total = totals.transactions + totals.accounts + totals.goals;
        const returned =
          results.transactions.length + results.accounts.length + results.goals.length;
        const hasMore = Object.values(totals).some((count) => input.page * pageSize < count);
        const truncated = input.pageSize > pageSize || hasMore;
        return {
          ...searchResults,
          total,
          returned,
          page: input.page,
          pageSize,
          hasMore,
          truncated,
          ...(truncated && {
            notice: `Showing ${returned} of ${total} search results (page ${input.page}, pageSize ${pageSize} per result type). Request page=${input.page + 1} to continue.`,
          }),
        };
      },
      summarize: (output) => {
        const results = output as {
          transactions: unknown[];
          accounts: unknown[];
          goals: unknown[];
        };
        return `Found ${results.transactions.length} transaction(s), ${results.accounts.length} account(s), ${results.goals.length} goal(s)`;
      },
    }),
  ];
}
