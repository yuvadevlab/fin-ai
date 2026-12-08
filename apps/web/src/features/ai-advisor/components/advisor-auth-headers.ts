/**
 * @file apps/web/src/features/ai-advisor/components/advisor-auth-headers.ts
 * @description Resolves stored FinAI credentials into request headers for the advisor Gateway.
 * @module @fin-ai/web/features/ai-advisor/components/advisor-auth-headers
 */

import { HttpHeader, StorageKey } from "@fin-ai/shared-types";

/** Returns the current browser session and workspace headers when available. */
export function getFinaiAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const headers: Record<string, string> = {};
  const token =
    localStorage.getItem(StorageKey.TOKEN) ||
    localStorage.getItem(StorageKey.DEVLAB_ACCESS_TOKEN) ||
    localStorage.getItem(StorageKey.DEVLAB_AUTH_TOKEN);
  if (token) headers[HttpHeader.AUTHORIZATION] = `Bearer ${token}`;
  const workspaceId = localStorage.getItem(StorageKey.WORKSPACE_ID);
  if (workspaceId) headers[HttpHeader.X_WORKSPACE_ID] = workspaceId;
  return headers;
}
