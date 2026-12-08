import { Module } from "@nestjs/common";
import { AnalyticsController } from "./analytics.controller";
import { InsightsController } from "./insights.controller";
import { AnalyticsService } from "./analytics.service";
import { AnalyticsRepository } from "./repositories";
import { DashboardStatsService, HealthConfigService, SpendingTrendsService } from "./services";

@Module({
  controllers: [AnalyticsController, InsightsController],
  providers: [
    AnalyticsRepository,
    DashboardStatsService,
    HealthConfigService,
    SpendingTrendsService,
    AnalyticsService,
  ],
  exports: [AnalyticsService, HealthConfigService],
})
export class AnalyticsModule {}
