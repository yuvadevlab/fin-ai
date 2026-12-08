import { Body, Controller, Headers, Post, UseGuards } from "@nestjs/common";
import { API_ENDPOINTS, HttpHeader, McpJsonRpcVersion } from "@fin-ai/shared-types";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { CurrentWorkspace } from "@/common/decorators/current-workspace.decorator";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { WorkspaceGuard } from "@/common/guards/workspace.guard";
import { McpService, type McpJsonRpcRequest } from "./mcp.service";
import { MCP_JSONRPC_INTERNAL_ERROR_CODE } from "./mcp.constants";

@Controller(API_ENDPOINTS.MCP.BASE)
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
    @Headers(HttpHeader.X_REQUEST_ID_LOWER) requestId: string | undefined,
    @Headers(HttpHeader.X_CONVERSATION_ID) conversationId: string | undefined,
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
        jsonrpc: McpJsonRpcVersion,
        id: body?.id ?? null,
        result,
      };
    } catch (error) {
      return {
        jsonrpc: McpJsonRpcVersion,
        id: body?.id ?? null,
        error: {
          code: MCP_JSONRPC_INTERNAL_ERROR_CODE,
          message: (error as Error).message,
        },
      };
    }
  }
}
