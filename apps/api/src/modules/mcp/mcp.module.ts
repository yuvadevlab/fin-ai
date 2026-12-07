import { Module } from "@nestjs/common";
import { AgentModule } from "@/modules/agent/agent.module";
import { AuthModule } from "@/modules/auth/auth.module";
import { WorkspacesModule } from "@/modules/workspaces/workspaces.module";
import { McpController } from "./mcp.controller";
import { McpService } from "./mcp.service";

@Module({
  imports: [AgentModule, AuthModule, WorkspacesModule],
  controllers: [McpController],
  providers: [McpService],
})
export class McpModule {}
