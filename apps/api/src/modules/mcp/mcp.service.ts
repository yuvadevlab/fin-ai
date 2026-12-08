import { Injectable } from "@nestjs/common";
import { Logger } from "@yuva-devlab/logger";
import { AgentActionStatus } from "@fin-ai/database";
import {
  AgentCardType,
  McpContentType,
  McpRiskLevel,
  ToolAccessLevel,
  ToolConfirmationType,
} from "@fin-ai/shared-types";
import {
  inferToolCategory,
  MCP_DEFAULT_SESSION_TITLE,
  MCP_ERROR_MESSAGES,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_INFO,
  McpRpcMethod,
} from "./mcp.constants";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { AgentActionService } from "@/modules/agent/action.service";
import { ToolRegistry } from "@/modules/agent/tool-registry";
import type { AgentContext } from "@/modules/agent/agent.types";

export interface McpExecutionContext {
  userId: string;
  workspaceId?: string;
  memberUserIds?: string[];
  isReadOnly?: boolean;
  conversationId?: string;
  requestId?: string;
}

export interface McpJsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

function buildEditableParams(input: Record<string, unknown>) {
  return Object.entries(input)
    .filter(
      ([, val]) => typeof val === "string" || typeof val === "number" || typeof val === "boolean",
    )
    .slice(0, 6)
    .map(([key, val]) => ({
      key,
      label: key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()),
      type: typeof val === "number" ? "number" : typeof val === "boolean" ? "boolean" : "text",
      value: val as string | number | boolean,
    }));
}

@Injectable()
export class McpService {
  private readonly logger = new Logger(McpService.name);

  constructor(
    private readonly registry: ToolRegistry,
    private readonly actionService: AgentActionService,
    private readonly prisma: PrismaService,
  ) {}

  async handleRpc(request: McpJsonRpcRequest, ctx: McpExecutionContext) {
    const { method, params = {} } = request;

    if (method === McpRpcMethod.INITIALIZE) {
      return {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: MCP_SERVER_INFO,
      };
    }

    if (method === McpRpcMethod.TOOLS_LIST) {
      const definitions = this.registry.toLlmDefinitions({ readOnly: ctx.isReadOnly });
      return {
        tools: definitions.map((def) => {
          const tool = this.registry.get(def.name);
          return {
            name: def.name,
            description: def.description,
            inputSchema: def.parameters,
            category: inferToolCategory(def.name),
            readOnly: tool?.access === ToolAccessLevel.READ,
          };
        }),
      };
    }

    if (method === McpRpcMethod.TOOLS_CALL) {
      return this.callTool(
        String(params.name ?? ""),
        (params.arguments as Record<string, unknown> | undefined) ?? {},
        ctx,
      );
    }

    throw new Error(`Unsupported MCP method: ${method}`);
  }

  private async callTool(
    toolName: string,
    rawArgs: Record<string, unknown>,
    ctx: McpExecutionContext,
  ) {
    const tool = this.registry.get(toolName);
    if (!tool) {
      return {
        isError: true,
        content: [
          {
            type: McpContentType.TEXT,
            text: `${MCP_ERROR_MESSAGES.UNKNOWN_TOOL_PREFIX}${toolName}`,
          },
        ],
      };
    }

    if (ctx.isReadOnly && tool.access === ToolAccessLevel.WRITE) {
      return {
        isError: true,
        content: [{ type: McpContentType.TEXT, text: MCP_ERROR_MESSAGES.READ_ONLY_WRITE_DISABLED }],
      };
    }

    const confirmedActionId =
      typeof rawArgs._confirmedActionId === "string" ? rawArgs._confirmedActionId : undefined;

    if (tool.confirmation === ToolConfirmationType.REQUIRED) {
      if (confirmedActionId) {
        const existingAction = await this.prisma.client.agentAction.findFirst({
          where: {
            id: confirmedActionId,
            userId: ctx.userId,
            tool: toolName,
            status: AgentActionStatus.PROPOSED,
          },
          select: { id: true },
        });
        if (!existingAction) {
          return {
            isError: true,
            content: [
              { type: McpContentType.TEXT, text: MCP_ERROR_MESSAGES.INVALID_OR_EXPIRED_ACTION },
            ],
          };
        }
        const cleanArgs = { ...rawArgs };
        delete cleanArgs._confirmedActionId;
        const parsed = tool.schema.safeParse(cleanArgs);
        if (parsed.success) {
          await this.prisma.client.agentAction.updateMany({
            where: {
              id: confirmedActionId,
              userId: ctx.userId,
              tool: toolName,
              status: AgentActionStatus.PROPOSED,
            },
            data: { input: parsed.data as object },
          });
        }
        const confirmed = await this.actionService.confirm(confirmedActionId, ctx.userId);
        return {
          isError: false,
          content: [{ type: McpContentType.TEXT, text: JSON.stringify(confirmed) }],
          structuredContent: confirmed as unknown as Record<string, unknown>,
        };
      }

      const validated = tool.schema.parse(rawArgs);
      const resolvedInput = tool.resolveInput
        ? await tool.resolveInput(validated, {
            userId: ctx.userId,
            workspaceId: ctx.workspaceId,
            memberUserIds: ctx.memberUserIds,
          })
        : validated;
      const conversationId = await this.resolveConversationId(ctx.userId, ctx.conversationId);

      const action = await this.actionService.propose({
        userId: ctx.userId,
        conversationId,
        tool: toolName,
        input: resolvedInput,
        runId: ctx.requestId,
      });

      const card = tool.describe
        ? tool.describe(resolvedInput)
        : { type: AgentCardType.CONFIRMATION, title: tool.label ?? `Confirm ${toolName}` };

      const structuredContent = {
        requiresConfirmation: true,
        actionId: action.id,
        version: 1,
        summary: card.title,
        expectedOutcome: `Executes ${tool.label ?? toolName} in your FinAI workspace`,
        riskLevel: McpRiskLevel.MEDIUM,
        editableParams: buildEditableParams(resolvedInput as Record<string, unknown>),
        card,
      };

      return {
        isError: false,
        content: [{ type: McpContentType.TEXT, text: JSON.stringify(structuredContent) }],
        structuredContent,
      };
    }

    const validated = tool.schema.parse(rawArgs);
    const conversationId = await this.resolveConversationId(ctx.userId, ctx.conversationId);
    const agentCtx: AgentContext = {
      userId: ctx.userId,
      conversationId,
      runId: ctx.requestId ?? `mcp-${Date.now()}`,
      workspaceId: ctx.workspaceId,
      memberUserIds: ctx.memberUserIds,
      isWorkspaceReadOnly: ctx.isReadOnly,
    };

    const output = await tool.execute(validated, agentCtx);
    const serialized = tool.serialize(output);
    this.logger.info(`[callTool] Executed MCP read tool "${toolName}"`);
    return {
      isError: false,
      content: [{ type: McpContentType.TEXT, text: JSON.stringify(serialized) }],
      structuredContent:
        serialized && typeof serialized === "object"
          ? (serialized as Record<string, unknown>)
          : { result: serialized },
    };
  }

  private async resolveConversationId(userId: string, conversationId?: string): Promise<string> {
    if (conversationId) {
      const found = await this.prisma.client.conversation.findFirst({
        where: { id: conversationId, userId },
        select: { id: true },
      });
      if (found) return found.id;
    }

    const created = await this.prisma.client.conversation.create({
      data: {
        userId,
        title: MCP_DEFAULT_SESSION_TITLE,
      },
      select: { id: true },
    });
    return created.id;
  }
}
