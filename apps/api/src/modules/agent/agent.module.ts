import { Module } from "@nestjs/common";
import { AccountsModule } from "@/modules/accounts/accounts.module";
import { AnalyticsModule } from "@/modules/analytics/analytics.module";
import { AiModule } from "@/modules/ai/ai.module";
import { SearchModule } from "@/modules/search/search.module";
import { TransactionsModule } from "@/modules/transactions/transactions.module";
import { CategoriesModule } from "@/modules/categories/categories.module";
import { BudgetsModule } from "@/modules/budgets/budgets.module";
import { GoalsModule } from "@/modules/goals/goals.module";
import { InvestmentsModule } from "@/modules/investments/investments.module";
import { NotificationsModule } from "@/modules/notifications/notifications.module";
import { WorkspacesModule } from "@/modules/workspaces/workspaces.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { AgentController } from "./agent.controller";
import { AgentService } from "./agent.service";
import { AgentActionService } from "./action.service";
import { ActionManager } from "./action-manager";
import { AuditService } from "./audit.service";
import { ToolRegistry } from "./tool-registry";
import { EntityMemoryService } from "./entity-memory";
import { AgentModelFactory, AgentOrchestratorService, AgentTurnRunner } from "./runners";
import { AgentToolDispatcher } from "./dispatchers";
import { AgentTitleService } from "./agent-title.service";
import { AgentRequestBuilderService } from "./services/agent-request-builder.service";

/**
 * AgentModule wires the full agent stack: HTTP transport (controller), the
 * decision loop (AgentService), two-phase writes (AgentActionService + AuditService),
 * the tool catalog (ToolRegistry), entity memory, and the extracted sub-services.
 */
@Module({
  imports: [
    AccountsModule,
    AnalyticsModule,
    AiModule,
    SearchModule,
    TransactionsModule,
    CategoriesModule,
    BudgetsModule,
    GoalsModule,
    InvestmentsModule,
    NotificationsModule,
    WorkspacesModule,
    AuthModule,
  ],
  controllers: [AgentController],
  providers: [
    AgentService,
    AgentActionService,
    AgentTitleService,
    AgentRequestBuilderService,
    ActionManager,
    AuditService,
    ToolRegistry,
    EntityMemoryService,
    AgentModelFactory,
    AgentTurnRunner,
    AgentOrchestratorService,
    AgentToolDispatcher,
  ],
  exports: [ToolRegistry, AgentActionService],
})
export class AgentModule {}
