import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import {
  buildToolPlanInstructions,
  resolveAiProvider,
  stripToolPlanTags,
  type LlmChatRequest,
  type LlmMessage,
} from "@fin-ai/ai-engine";
import { buildAgentDynamicContext, buildAgentSystemPrompt } from "@fin-ai/prompts";
import { ContextBuilderService } from "@/modules/ai/context-builder.service";
import { ConversationService } from "@/modules/ai/conversation.service";
import { ToolRegistry } from "../tool-registry";
import { ActionManager } from "../action-manager";
import { EntityMemoryService } from "../entity-memory";
import { serverTodayISO } from "../date.utils";
import { buildPendingActionSection, SHARED_WORKSPACE_AGENT_NOTICE } from "../utils";
import { AiProvider, AiProviderRole, LlmRole, MessageRole } from "@fin-ai/shared-types";
import type { AgentWorkspaceContext } from "../agent.types";
import { selectToolsForTurn } from "./tool-intent-filter";

interface ProviderContextLimits {
  historyWindow: number;
  maxRecentTxns: number;
}

const LIGHTWEIGHT_TX_RECENT_LIMIT = 5;

/**
 * Dynamically resolves context sizing limits based on active LLM provider limits.
 */
function resolveProviderContextLimits(): ProviderContextLimits {
  try {
    const provider = resolveAiProvider(process.env, AiProviderRole.AGENT);
    switch (provider) {
      case AiProvider.GROQ:
        // Groq enforces strict token-per-minute limits (8,000 TPM on free tier)
        return { historyWindow: 8, maxRecentTxns: 12 };
      case AiProvider.OLLAMA:
        // Local inference engines
        return { historyWindow: 12, maxRecentTxns: 20 };
      case AiProvider.GOOGLE_AI_STUDIO:
      case AiProvider.OPENROUTER:
      case AiProvider.CLINE:
        // High TPM / large context windows
        return { historyWindow: 20, maxRecentTxns: 30 };
      default:
        return { historyWindow: 12, maxRecentTxns: 25 };
    }
  } catch {
    return { historyWindow: 12, maxRecentTxns: 25 };
  }
}

export interface ChatRequestAssembly {
  request: LlmChatRequest;
  pendingAction: Awaited<ReturnType<ActionManager["getPendingAction"]>>;
  needsTools: boolean;
}

/**
 * Encapsulates the multi-turn context assembly for agent interactions.
 * Keeps the system prompt static for provider prefix caching while placing
 * volatile financial context in a trailing context block and filtering tools by intent.
 */
@Injectable()
export class AgentRequestBuilderService {
  private readonly logger = new Logger(AgentRequestBuilderService.name);

  constructor(
    private readonly registry: ToolRegistry,
    private readonly conversationService: ConversationService,
    private readonly contextBuilder: ContextBuilderService,
    private readonly actionManager: ActionManager,
    private readonly entityMemory: EntityMemoryService,
  ) {}

  async build(
    userId: string,
    conversationId: string,
    wsContext?: AgentWorkspaceContext,
  ): Promise<ChatRequestAssembly> {
    this.logger.info(`[build] Building context for convo ${conversationId.slice(0, 8)}`);

    const limits = resolveProviderContextLimits();
    const recent = await this.conversationService.getRecentMessages(
      conversationId,
      limits.historyWindow,
    );
    const pendingAction = await this.actionManager.getPendingAction(conversationId, userId);

    const history: LlmMessage[] = recent
      .reverse()
      .map((m) => ({
        role: m.role === MessageRole.ASSISTANT ? ("assistant" as const) : ("user" as const),
        content: m.role === MessageRole.ASSISTANT ? stripToolPlanTags(m.content).trim() : m.content,
      }))
      // Drop corrupted empty/tag-only assistant messages so they cannot poison future turns
      .filter((m) => m.role !== "assistant" || m.content.length > 0);

    const allTools = this.registry.list({ readOnly: wsContext?.isReadOnly });
    const { allowedToolNames, isLightweightTxTurn } = selectToolsForTurn(
      allTools,
      history,
      pendingAction?.tool,
    );

    const maxRecentTxns = isLightweightTxTurn
      ? Math.min(limits.maxRecentTxns, LIGHTWEIGHT_TX_RECENT_LIMIT)
      : limits.maxRecentTxns;

    const snapshot = await this.contextBuilder.buildFinanceContext(
      userId,
      wsContext?.workspaceId,
      wsContext?.memberUserIds,
      { maxRecentTxns },
    );
    const entityMemoryData = await this.entityMemory.load(conversationId);

    const activeTools = this.registry.list({
      readOnly: wsContext?.isReadOnly,
      allowedToolNames,
    });

    let systemPrompt = buildAgentSystemPrompt({
      toolPlanInstructions: buildToolPlanInstructions(activeTools.map((t) => t.name)),
      currentDate: serverTodayISO(),
    });

    if (wsContext?.isReadOnly) {
      systemPrompt += `\n\n${SHARED_WORKSPACE_AGENT_NOTICE}`;
    }

    const dynamicContext = buildAgentDynamicContext({
      portfolioSnapshot: snapshot,
      entityMemory: this.entityMemory.buildPromptSection(entityMemoryData),
      pendingAction: pendingAction
        ? buildPendingActionSection(pendingAction.id, pendingAction.tool, pendingAction.input)
        : "",
    });

    const contextMessage: LlmMessage = {
      role: LlmRole.USER,
      content: dynamicContext,
    };

    const messagesWithContext =
      history.length > 0
        ? [...history.slice(0, -1), contextMessage, history[history.length - 1]!]
        : [contextMessage];

    return {
      request: {
        messages: [{ role: LlmRole.SYSTEM, content: systemPrompt }, ...messagesWithContext],
        tools: this.registry.toLlmDefinitions({
          readOnly: wsContext?.isReadOnly,
          allowedToolNames,
        }),
      },
      pendingAction,
      needsTools: true,
    };
  }
}
