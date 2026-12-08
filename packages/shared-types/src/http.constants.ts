/**
 * @file packages/shared-types/src/http.constants.ts
 * @description Canonical HTTP headers, methods, content types, and MCP/service protocol constants.
 * @module @fin-ai/shared-types/http-constants
 */

/** Canonical HTTP header names used across FinAI API and Web clients. */
export const HttpHeader = {
  AUTHORIZATION: "Authorization",
  AUTHORIZATION_LOWER: "authorization",
  CONTENT_TYPE: "Content-Type",
  CONTENT_TYPE_LOWER: "content-type",
  ACCEPT: "Accept",
  CACHE_CONTROL: "Cache-Control",
  CONNECTION: "Connection",
  X_WORKSPACE_ID: "X-Workspace-Id",
  X_WORKSPACE_ID_LOWER: "x-workspace-id",
  X_REQUEST_ID: "X-Request-Id",
  X_REQUEST_ID_LOWER: "x-request-id",
  X_CONVERSATION_ID: "x-conversation-id",
  X_CORRELATION_ID: "X-Correlation-Id",
  X_CORRELATION_ID_LOWER: "x-correlation-id",
  X_TENANT_ID: "X-Tenant-Id",
  X_TENANT_ID_LOWER: "x-tenant-id",
  X_ACCEL_BUFFERING: "X-Accel-Buffering",
  X_FORWARDED_FOR: "x-forwarded-for",
  X_REQUESTED_WITH: "X-Requested-With",
} as const;

/** Canonical MIME types and SSE header values. */
export const ContentType = {
  JSON: "application/json",
  EVENT_STREAM_UTF8: "text/event-stream; charset=utf-8",
  NO_CACHE_TRANSFORM: "no-cache, no-transform",
  KEEP_ALIVE: "keep-alive",
  NO: "no",
} as const;

/** Canonical HTTP methods. */
export const HttpMethod = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
  OPTIONS: "OPTIONS",
} as const;

/** Service health probe status values. */
export const ServiceStatus = {
  OK: "ok",
} as const;

/** MCP JSON-RPC protocol constants. */
export const McpContentType = {
  TEXT: "text",
} as const;

export const McpRiskLevel = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
} as const;

export const McpJsonRpcVersion = "2.0";

/** Standard HTTP status codes used by Web API routes and clients. */
export enum HttpStatusCode {
  OK = 200,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
}

/** External Portal application status values. */
export enum ExternalServiceStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  MAINTENANCE = "MAINTENANCE",
}

/** Standard SSE frame delimiter constants. */
export const SseProtocol = {
  DATA_PREFIX: "data:",
  DONE: "[DONE]",
} as const;

/** Standard Node environment names. */
export enum NodeEnv {
  DEVELOPMENT = "development",
  PRODUCTION = "production",
  TEST = "test",
}
