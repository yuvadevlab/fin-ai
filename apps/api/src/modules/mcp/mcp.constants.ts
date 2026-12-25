/**
 * @file apps/api/src/modules/mcp/mcp.constants.ts
 * @description Centralized MCP server metadata, JSON-RPC constants, and error messages.
 * @module @fin-ai/api/mcp
 */

import { DEVLAB_CONFIG } from "@fin-ai/shared-types";

export const MCP_PROTOCOL_VERSION = "2024-11-05";

export const MCP_SERVER_INFO = {
  name: `${DEVLAB_CONFIG.APP_ID}-mcp`,
  version: "1.0.0",
} as const;

export const MCP_DEFAULT_SESSION_TITLE = "AI Advisor Session";

export const MCP_JSONRPC_INTERNAL_ERROR_CODE = -32000;

export const McpRpcMethod = {
  INITIALIZE: "initialize",
  TOOLS_LIST: "tools/list",
  TOOLS_CALL: "tools/call",
} as const;

export const McpToolCategory = {
  DATABASE: "database",
  SEARCH: "search",
  CALCULATION: "calculation",
  CUSTOM: "custom",
} as const;

export const MCP_ERROR_MESSAGES = {
  READ_ONLY_WRITE_DISABLED: "Workspace is read-only; write tools are disabled.",
  INVALID_OR_EXPIRED_ACTION: "Invalid or expired confirmation action.",
  UNKNOWN_TOOL_PREFIX: "Unknown tool: ",
} as const;

export function inferToolCategory(name: string): string {
  if (name.includes("search")) return McpToolCategory.SEARCH;
  if (name.includes("analytics") || name.includes("summary") || name.includes("forecast")) {
    return McpToolCategory.CALCULATION;
  }
  if (
    name.includes("transaction") ||
    name.includes("budget") ||
    name.includes("goal") ||
    name.includes("account")
  ) {
    return McpToolCategory.DATABASE;
  }
  return McpToolCategory.CUSTOM;
}
