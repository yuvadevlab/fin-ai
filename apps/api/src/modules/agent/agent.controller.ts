import { Controller, Get, Param, Post, Query, Body, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { ThrottlerGuard } from "@nestjs/throttler";
import { Logger } from "@yuva-devlab/logger";
import { API_ENDPOINTS, SEARCH_PARAMS } from "@fin-ai/shared-types";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { WorkspaceGuard } from "@/common/guards/workspace.guard";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { AgentActionService } from "./action.service";

/**
 * HTTP entry points for agent HITL confirmation actions.
 *
 * Agentic chat execution runs through DevLab AI Studio Gateway + FinAI MCP;
 * these endpoints handle confirming, rejecting, and listing proposed actions.
 */
@ApiTags("Agent")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, ThrottlerGuard)
@Controller(API_ENDPOINTS.AGENT.BASE)
export class AgentController {
  private readonly logger = new Logger(AgentController.name);
  constructor(private readonly actionService: AgentActionService) {}

  @Post(API_ENDPOINTS.AGENT.ACTION_SEGMENTS.CONFIRM_PARAM)
  @ApiOperation({
    summary: "Confirm and execute a proposed agent action (optionally for a specific item)",
  })
  confirm(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body()
    body?: {
      itemIndex?: number;
      editedParams?: Record<string, string | number | boolean>;
    },
  ) {
    this.logger.info(
      `[confirm] Confirming action ${id.slice(0, 8)} for user ${userId.slice(0, 8)}${body?.itemIndex !== undefined ? ` (item ${body.itemIndex})` : ""}`,
    );
    return this.actionService.confirm(id, userId, body);
  }

  @Post(API_ENDPOINTS.AGENT.ACTION_SEGMENTS.REJECT_PARAM)
  @ApiOperation({
    summary: "Reject and cancel a proposed agent action (optionally for a specific item)",
  })
  reject(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() body?: { itemIndex?: number },
  ) {
    this.logger.info(
      `[reject] Rejecting action ${id.slice(0, 8)} for user ${userId.slice(0, 8)}${body?.itemIndex !== undefined ? ` (item ${body.itemIndex})` : ""}`,
    );
    return this.actionService.reject(id, userId, body);
  }

  @Get(API_ENDPOINTS.AGENT.ACTION_SEGMENTS.PROPOSED_SUBPATH)
  @ApiOperation({ summary: "List pending agent actions awaiting confirmation" })
  listProposed(
    @CurrentUser("id") userId: string,
    @Query(SEARCH_PARAMS.CONVERSATION_ID) conversationId?: string,
  ) {
    this.logger.info(
      `[listProposed] Listing pending actions for user ${userId.slice(0, 8)}${conversationId ? ` (convo: ${conversationId.slice(0, 8)})` : ""}`,
    );
    return this.actionService.listProposed(userId, conversationId);
  }

  @Get(API_ENDPOINTS.AGENT.ACTION_SEGMENTS.HISTORY_SUBPATH)
  @ApiOperation({ summary: "List all agent actions (any status) for a conversation" })
  listByConversation(
    @CurrentUser("id") userId: string,
    @Query(SEARCH_PARAMS.CONVERSATION_ID) conversationId: string,
  ) {
    this.logger.info(
      `[listByConversation] Listing all actions for user ${userId.slice(0, 8)} convo ${(conversationId ?? "").slice(0, 8)}`,
    );
    return this.actionService.listByConversation(userId, conversationId);
  }
}
