/**
 * @file apps/api/src/modules/mcp/mcp-response.helper.ts
 * @description Adaptive pagination clamping and bounded response serialization for MCP tools.
 */

import { AGENT_TOOL_LIMITS, McpContentType } from "@fin-ai/shared-types";

function getPaginationMetadata(serialized: unknown): Record<string, unknown> {
  if (typeof serialized !== "object" || serialized === null || Array.isArray(serialized)) {
    return {};
  }

  const payload = serialized as Record<string, unknown>;
  if (
    typeof payload.total !== "number" ||
    typeof payload.returned !== "number" ||
    typeof payload.page !== "number" ||
    typeof payload.pageSize !== "number" ||
    typeof payload.hasMore !== "boolean" ||
    typeof payload.truncated !== "boolean"
  ) {
    return {};
  }

  return {
    total: payload.total,
    returned: payload.returned,
    page: payload.page,
    pageSize: payload.pageSize,
    hasMore: payload.hasMore,
    ...(typeof payload.notice === "string" && { notice: payload.notice }),
  };
}

/** Clamps oversized pagination/limit parameters instead of throwing validation errors. */
export function clampMcpArgs(rawArgs: Record<string, unknown>): Record<string, unknown> {
  const normalized = { ...rawArgs };
  if (typeof normalized.pageSize === "number") {
    normalized.pageSize = Math.max(
      1,
      Math.min(normalized.pageSize, AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE),
    );
  }
  if (typeof normalized.limit === "number") {
    normalized.limit = Math.max(
      1,
      Math.min(normalized.limit, AGENT_TOOL_LIMITS.MAX_ANALYTICS_LIMIT),
    );
  }
  return normalized;
}

/** Bounds serialized MCP tool payloads to `AGENT_TOOL_LIMITS.MAX_RESPONSE_CHARS`. */
export function buildBoundedMcpToolResult(serialized: unknown) {
  const serializedJson = JSON.stringify(serialized);
  const isOversized = serializedJson.length > AGENT_TOOL_LIMITS.MAX_RESPONSE_CHARS;
  const responseLimitNotice = `Output exceeded ${AGENT_TOOL_LIMITS.MAX_RESPONSE_CHARS} chars; narrow your filters or pageSize.`;
  const paginationMetadata = isOversized ? getPaginationMetadata(serialized) : {};
  const existingNotice =
    typeof paginationMetadata.notice === "string" ? paginationMetadata.notice : undefined;
  const boundedPayload = isOversized
    ? {
        ...paginationMetadata,
        truncated: true,
        notice: [existingNotice, responseLimitNotice].filter(Boolean).join(" "),
        preview: serializedJson.slice(0, AGENT_TOOL_LIMITS.MAX_RESPONSE_CHARS),
      }
    : serialized;
  return {
    isError: false,
    content: [
      {
        type: McpContentType.TEXT,
        text: isOversized ? JSON.stringify(boundedPayload) : serializedJson,
      },
    ],
    structuredContent:
      boundedPayload && typeof boundedPayload === "object"
        ? (boundedPayload as Record<string, unknown>)
        : { result: boundedPayload },
  };
}
