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
import { AgentActionService } from "./action.service";
import { ActionManager } from "./action-manager";
import { AuditService } from "./audit.service";
import { ToolCatalogInitializer } from "./tool-catalog.initializer";
import { ToolRegistry } from "./tool-registry";
import { EntityMemoryService } from "./entity-memory";

/**
 * AgentModule wires FinAI's HITL action endpoints (AgentController),
 * two-phase writes (AgentActionService + AuditService), and the MCP tool catalog (ToolRegistry).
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
    AgentActionService,
    ActionManager,
    AuditService,
    ToolRegistry,
    ToolCatalogInitializer,
    EntityMemoryService,
  ],
  exports: [ToolRegistry, AgentActionService],
})
export class AgentModule {}
