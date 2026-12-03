import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiTags, ApiBearerAuth } from "@nestjs/swagger";
import { type Response } from "express";
import { Logger } from "@yuva-devlab/logger";
import { JwtAuthGuard } from "@/common/guards/jwt-auth.guard";
import { CurrentUser } from "@/common/decorators/current-user.decorator";
import { AiModelService } from "@/modules/ai/ai-model.service";
import { ContextBuilderService } from "@/modules/ai/context-builder.service";
import { ConversationService } from "@/modules/ai/conversation.service";
import {
  buildInsightSystemPrompt,
  buildPageInsightUserPrompt,
  buildEmojiSuggestionUserPrompt,
  EMOJI_SUGGESTION_SYSTEM_PROMPT,
} from "@fin-ai/prompts";
/**
 * AI utility controller (conversations, page insights, emoji suggestions).
 *
 * Handles:
 * - Conversation CRUD (`GET /conversations`, `GET /conversations/:id`, `DELETE ...`)
 * - Page-level micro-insights (`GET /ai/insight?page=…`)
 * - Emoji suggestions (`GET /ai/suggest-emoji?category=…`)
 *
 * Note: Agentic chat runs through Studio Gateway (+ FinAI MCP) or `AgentController` (`POST /agent/chat`).
 */
@ApiTags("AI")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(
    private readonly aiModelService: AiModelService,
    private readonly contextBuilder: ContextBuilderService,
    private readonly conversationService: ConversationService,
  ) {}

  @Get("conversations")
  @ApiOperation({ summary: "List all AI conversations for the current user" })
  getConversations(@CurrentUser("id") userId: string): Promise<Record<string, unknown>[]> {
    this.logger.info(`[getConversations] Fetching conversations for user ${userId.slice(0, 8)}`);
    return this.conversationService.getConversations(userId);
  }

  @Post("conversations")
  @ApiOperation({ summary: "Create a new AI conversation for the current user" })
  createConversation(
    @Body() body: { title?: string },
    @CurrentUser("id") userId: string,
  ): Promise<Record<string, unknown>> {
    const title = body?.title?.trim() || "New chat";
    return this.conversationService.createConversation(userId, title) as Promise<
      Record<string, unknown>
    >;
  }

  @Post("conversations/:id/messages")
  @ApiOperation({ summary: "Append a user or assistant message to an existing conversation" })
  async addConversationMessage(
    @Param("id") id: string,
    @Body() body: { role?: string; content?: string },
    @CurrentUser("id") userId: string,
  ): Promise<Record<string, unknown>> {
    const content = body?.content?.trim();
    if (!content) {
      throw new BadRequestException("Message content is required");
    }
    const convo = await this.conversationService.getConversation(id, userId);
    if (!convo) {
      throw new NotFoundException(`Conversation "${id}" not found`);
    }
    const role = body?.role?.toLowerCase() === "assistant" ? "assistant" : "user";
    return this.conversationService.addMessage(id, role, content) as Promise<
      Record<string, unknown>
    >;
  }

  @Get("suggest-emoji")
  @ApiOperation({ summary: "Suggest a relevant emoji for a category name" })
  async suggestEmoji(@Query("category") category: string): Promise<{ emoji: string }> {
    if (!category) {
      throw new Error("Category name is required");
    }
    this.logger.info(`[suggestEmoji] Request for category: "${category}"`);
    const prompt = buildEmojiSuggestionUserPrompt(category);

    const response = await this.aiModelService.chat({
      systemPrompt: EMOJI_SUGGESTION_SYSTEM_PROMPT,
      prompt,
    });

    return { emoji: response.trim() || "📁" };
  }

  @Get("conversations/:id")
  @ApiOperation({ summary: "Get a conversation with its messages" })
  getConversation(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<Record<string, unknown> | null> {
    this.logger.info(
      `[getConversation] Fetching convo ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    return this.conversationService.getConversation(id, userId);
  }

  @Delete("conversations/:id")
  @ApiOperation({ summary: "Delete an AI conversation" })
  async deleteConversation(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<{ success: boolean }> {
    this.logger.info(
      `[deleteConversation] Deleting convo ${id.slice(0, 8)} for user ${userId.slice(0, 8)}`,
    );
    const success = await this.conversationService.deleteConversation(id, userId);
    return { success };
  }

  @Get("insight")
  @ApiOperation({
    summary: "Stream a short AI insight for a given page context via SSE",
  })
  async insight(
    @CurrentUser("id") userId: string,
    @Query("page") page: string = "dashboard",
    @Res() res: Response,
  ) {
    this.logger.info(
      `[insight] Generating page insight for "${page}" (user: ${userId.slice(0, 8)})`,
    );
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders();

    const context = await this.contextBuilder.buildFinanceContext(userId);

    const prompt = buildPageInsightUserPrompt(page);
    const systemPrompt = buildInsightSystemPrompt(context);

    await this.aiModelService.streamChatWithCallback({ prompt, systemPrompt }, res);
    this.logger.info(`[insight] Stream finished for user ${userId.slice(0, 8)} (page: "${page}")`);
  }
}
