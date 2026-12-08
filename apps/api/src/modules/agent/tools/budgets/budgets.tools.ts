/**
 * @file apps/api/src/modules/agent/tools/budgets.tools.ts
 * @description Read + write tools over the BudgetsService.
 * @module @fin-ai/api/agent/tools/budgets
 */

import { z } from "zod";
import { defineTool } from "../../tool-factory";
import type { BudgetsService } from "@/modules/budgets/budgets.service";
import type { CategoriesService } from "@/modules/categories/categories.service";
import {
  agentCreateBudgetSchema,
  agentUpdateBudgetSchema,
  agentDeleteBudgetSchema,
} from "@fin-ai/validation";
import { formatINR } from "@fin-ai/finance-engine";
import {
  AgentCardType,
  AGENT_TOOL_LIMITS,
  AgentToolName,
  BudgetStatus,
  ConfirmationRowLabel,
  ToolAccessLevel,
  ToolConfirmationType,
  ToolInvalidationTag,
} from "@fin-ai/shared-types";
import { AGENT_TOOL_DESCRIPTIONS, AGENT_TOOL_LABELS, AGENT_TOOL_TITLES } from "@fin-ai/ai-engine";
import { resolveCategoryRef, splitRef } from "../../entity-reference";
import { resolveBudgetMatch } from "./budgets.resolve";
import { createBudgetTransferTool } from "./budgets.transfer.tool";
import { TOOL_MESSAGES } from "../tool-messages.constants";
import { paginateToolItems } from "../list-pagination.helper";

export function createBudgetsTools(
  budgetsService: BudgetsService,
  categoriesService: CategoriesService,
) {
  return [
    defineTool({
      name: AgentToolName.BUDGETS_LIST,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.BUDGETS_LIST],
      access: ToolAccessLevel.READ,
      confirmation: ToolConfirmationType.NONE,
      label: AGENT_TOOL_LABELS[AgentToolName.BUDGETS_LIST],
      schema: z.object({
        page: z.number().int().positive().default(1),
        pageSize: z.number().int().positive().default(AGENT_TOOL_LIMITS.DEFAULT_PAGE_SIZE),
      }),
      execute: async (input, ctx) => {
        const budgets = await budgetsService.findAll(
          ctx.userId,
          ctx.workspaceId,
          ctx.memberUserIds,
        );
        const { items, ...pagination } = paginateToolItems(
          budgets,
          input.page,
          input.pageSize,
          "budgets",
        );
        return {
          ...pagination,
          budgets: items,
          overCount: budgets.filter((budget) => budget.status === BudgetStatus.OVER).length,
        };
      },
      serialize: (output) => {
        const { budgets, total, returned, page, pageSize, hasMore, truncated, notice } = output as {
          budgets: {
            id: string;
            category?: { name: string };
            limit: number;
            spent: number;
            status: string;
          }[];
          total: number;
          returned: number;
          page: number;
          pageSize: number;
          hasMore: boolean;
          truncated: boolean;
          notice?: string;
          overCount: number;
        };
        return {
          total,
          returned,
          page,
          pageSize,
          hasMore,
          truncated,
          ...(notice && { notice }),
          budgets: budgets.map((b) => ({
            id: b.id,
            category: b.category?.name ?? "Category",
            limit: b.limit,
            spent: b.spent,
            status: b.status,
          })),
        };
      },
      summarize: (output) => {
        const { total, overCount } = output as {
          budgets: { status: string }[];
          total: number;
          overCount: number;
        };
        return TOOL_MESSAGES.BUDGETS.LISTED(total, overCount);
      },
    }),
    defineTool({
      name: AgentToolName.BUDGETS_CREATE,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.BUDGETS_CREATE],
      access: ToolAccessLevel.WRITE,
      confirmation: ToolConfirmationType.REQUIRED,
      label: AGENT_TOOL_LABELS[AgentToolName.BUDGETS_CREATE],
      invalidates: [ToolInvalidationTag.BUDGETS, ToolInvalidationTag.ANALYTICS],
      schema: agentCreateBudgetSchema,
      resolveInput: async (input, ctx) => {
        const refStr = input.category ?? input.categoryId;
        const category = await resolveCategoryRef(
          categoriesService,
          ctx.userId,
          splitRef(refStr) ?? { name: refStr ?? "" },
          { autoCreate: true },
        );
        return {
          ...input,
          categoryId: category.id,
          category: category.name,
        };
      },
      execute: async (input, ctx) => {
        const categoryId = input.categoryId!;
        const existing = await budgetsService.findAll(ctx.userId);
        const found = existing.find((b) => b.categoryId === categoryId);
        if (found) {
          return budgetsService.update(found.id, ctx.userId, { limit: input.limit });
        }
        return budgetsService.create(ctx.userId, {
          categoryId,
          limit: input.limit,
          startDate: input.startDate,
        });
      },
      describe: (input) => {
        const rows: [string, string][] = [
          [
            ConfirmationRowLabel.CATEGORY,
            input.category ?? input.categoryId ?? ConfirmationRowLabel.CATEGORY,
          ],
          [ConfirmationRowLabel.LIMIT, formatINR(input.limit)],
          [ConfirmationRowLabel.START_DATE, input.startDate ?? "Current month"],
        ];
        return {
          type: AgentCardType.CONFIRMATION,
          title: AGENT_TOOL_TITLES[AgentToolName.BUDGETS_CREATE],
          rows,
        };
      },
      summarize: (output) => {
        const budget = output as { limit: number; category?: { name: string } };
        return `Created budget for ${budget.category?.name ?? "category"} — limit ${formatINR(budget.limit)}`;
      },
    }),
    defineTool({
      name: AgentToolName.BUDGETS_UPDATE,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.BUDGETS_UPDATE],
      access: ToolAccessLevel.WRITE,
      confirmation: ToolConfirmationType.REQUIRED,
      label: AGENT_TOOL_LABELS[AgentToolName.BUDGETS_UPDATE],
      invalidates: [ToolInvalidationTag.BUDGETS, ToolInvalidationTag.ANALYTICS],
      schema: agentUpdateBudgetSchema,
      resolveInput: async (input, ctx) => {
        const match = await resolveBudgetMatch(
          budgetsService,
          categoriesService,
          ctx.userId,
          input.budgetId ?? input.category ?? input.categoryId,
        );
        return { ...input, budgetId: match.id, category: match.category?.name };
      },
      execute: async (input, ctx) =>
        budgetsService.update(input.budgetId!, ctx.userId, { limit: input.limit }),
      describe: (input) => ({
        type: AgentCardType.CONFIRMATION,
        title: AGENT_TOOL_TITLES[AgentToolName.BUDGETS_UPDATE],
        rows: [
          [ConfirmationRowLabel.CATEGORY, input.category ?? input.budgetId ?? "Budget"],
          [ConfirmationRowLabel.NEW_LIMIT, formatINR(input.limit)],
        ],
      }),
      summarize: () => "Budget limit updated",
    }),
    defineTool({
      name: AgentToolName.BUDGETS_DELETE,
      description: AGENT_TOOL_DESCRIPTIONS[AgentToolName.BUDGETS_DELETE],
      access: ToolAccessLevel.WRITE,
      confirmation: ToolConfirmationType.REQUIRED,
      label: AGENT_TOOL_LABELS[AgentToolName.BUDGETS_DELETE],
      invalidates: [ToolInvalidationTag.BUDGETS, ToolInvalidationTag.ANALYTICS],
      schema: agentDeleteBudgetSchema,
      resolveInput: async (input, ctx) => {
        const match = await resolveBudgetMatch(
          budgetsService,
          categoriesService,
          ctx.userId,
          input.budgetId ?? input.category ?? input.categoryId,
        );
        return { ...input, budgetId: match.id, category: match.category?.name };
      },
      execute: async (input, ctx) => budgetsService.remove(input.budgetId!, ctx.userId),
      describe: (input) => ({
        type: AgentCardType.CONFIRMATION,
        title: AGENT_TOOL_TITLES[AgentToolName.BUDGETS_DELETE],
        rows: [
          [ConfirmationRowLabel.CATEGORY, input.category ?? input.budgetId ?? "Budget"],
          [
            ConfirmationRowLabel.WARNING,
            "Permanent delete — budget tracking for this category stops",
          ],
        ],
      }),
      summarize: () => "Budget deleted",
    }),
    createBudgetTransferTool(budgetsService),
  ];
}
