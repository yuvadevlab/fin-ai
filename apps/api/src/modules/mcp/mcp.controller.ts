import { Body, Controller, Headers, Post, UseGuards } from "@nestjs/common";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { CurrentWorkspace } from "@/common/decorators/current-workspace.decorator";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { WorkspaceGuard } from "@/common/guards/workspace.guard";
import { McpService, type McpJsonRpcRequest } from "./mcp.service";

@Controller("mcp")
@UseGuards(JwtAuthGuard, WorkspaceGuard)
export class McpController {
  constructor(private readonly mcpService: McpService) {}

  @Post()
  async handleRpc(
    @Body() body: McpJsonRpcRequest,
    @CurrentUser("id") userId: string,
    @CurrentWorkspace("id") workspaceId: string | undefined,
    @CurrentWorkspace("memberUserIds") memberUserIds: string[] | undefined,
    @CurrentWorkspace("isReadOnly") isReadOnly: boolean | undefined,
    @Headers("x-request-id") requestId: string | undefined,
    @Headers("x-conversation-id") conversationId: string | undefined,
  ) {
    try {
      const result = await this.mcpService.handleRpc(body, {
        userId,
        workspaceId,
        memberUserIds,
        isReadOnly,
        requestId,
        conversationId,
      });
      return {
        jsonrpc: "2.0",
        id: body?.id ?? null,
        result,
      };
    } catch (error) {
      return {
        jsonrpc: "2.0",
        id: body?.id ?? null,
        error: {
          code: -32000,
          message: (error as Error).message,
        },
      };
    }
  }
}
