/**
 * @file apps/api/src/modules/agent/tool-catalog.initializer.ts
 * @description Registers all FinAI domain tools into ToolRegistry on NestJS module initialization
 * so McpService (tools/list & tools/call) exposes the full tool catalog.
 * @module @fin-ai/api/agent/tool-catalog-initializer
 */

import { Injectable, type OnModuleInit } from "@nestjs/common";
import { AccountsService } from "@/modules/accounts/accounts.service";
import { AnalyticsService } from "@/modules/analytics/analytics.service";
import { UsersService } from "@/modules/auth/users.service";
import { BudgetsService } from "@/modules/budgets/budgets.service";
import { CategoriesService } from "@/modules/categories/categories.service";
import { GoalsService } from "@/modules/goals/goals.service";
import { InvestmentsService } from "@/modules/investments/investments.service";
import { NotificationsService } from "@/modules/notifications/services/notifications.service";
import { SearchService } from "@/modules/search/search.service";
import { TransactionsService } from "@/modules/transactions/transactions.service";
import { WorkspacesInvitationsService } from "@/modules/workspaces/services/workspaces-invitations.service";
import { WorkspacesMembersService } from "@/modules/workspaces/services/workspaces-members.service";
import { WorkspacesService } from "@/modules/workspaces/services/workspaces.service";
import { ActionManager } from "./action-manager";
import { AgentActionService } from "./action.service";
import { buildAgentTools } from "./tool-factory";
import { ToolRegistry } from "./tool-registry";

@Injectable()
export class ToolCatalogInitializer implements OnModuleInit {
  constructor(
    private readonly registry: ToolRegistry,
    private readonly actionService: AgentActionService,
    private readonly actionManager: ActionManager,
    private readonly accountsService: AccountsService,
    private readonly analyticsService: AnalyticsService,
    private readonly searchService: SearchService,
    private readonly transactionsService: TransactionsService,
    private readonly categoriesService: CategoriesService,
    private readonly budgetsService: BudgetsService,
    private readonly goalsService: GoalsService,
    private readonly investmentsService: InvestmentsService,
    private readonly notificationsService: NotificationsService,
    private readonly workspacesService: WorkspacesService,
    private readonly workspacesInvitationsService: WorkspacesInvitationsService,
    private readonly workspacesMembersService: WorkspacesMembersService,
    private readonly usersService: UsersService,
  ) {}

  onModuleInit(): void {
    if (this.registry.list().length > 0) return;

    const tools = buildAgentTools({
      accountsService: this.accountsService,
      analyticsService: this.analyticsService,
      searchService: this.searchService,
      transactionsService: this.transactionsService,
      categoriesService: this.categoriesService,
      budgetsService: this.budgetsService,
      goalsService: this.goalsService,
      investmentsService: this.investmentsService,
      notificationsService: this.notificationsService,
      workspacesService: this.workspacesService,
      workspacesInvitationsService: this.workspacesInvitationsService,
      workspacesMembersService: this.workspacesMembersService,
      usersService: this.usersService,
      actionManager: this.actionManager,
      actionService: this.actionService,
    });

    for (const tool of tools) {
      this.registry.register(tool);
    }
  }
}
