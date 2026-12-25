/**
 * @file packages/shared-types/src/endpoints.ts
 * @description Single source of truth for REST API endpoint URIs across frontend and backend.
 * @module @fin-ai/shared-types/endpoints
 */

import rootPkg from "../../../package.json";

/**
 * REST API route paths consumed by HTTP clients and routing declarations.
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "auth/login",
    REGISTER: "auth/register",
    FORGOT_PASSWORD: "auth/forgot-password",
    RESET_PASSWORD: "auth/reset-password",
  },
  USERS: {
    PROFILE: "users/profile",
  },
  AGENT: {
    BASE: "agent",
    CHAT: "agent/chat",
    PROPOSED_ACTIONS: "agent/actions/proposed",
    ACTION_HISTORY: "agent/actions/history",
    CONFIRM_ACTION: (id: string) => `agent/actions/${id}/confirm`,
    REJECT_ACTION: (id: string) => `agent/actions/${id}/reject`,
    ACTION_SEGMENTS: {
      ACTIONS_PREFIX: "/agent/actions/",
      REJECT_SUFFIX: "/reject",
      CHAT_PATH: "/agent/chat",
      CONFIRM_PARAM: "actions/:id/confirm",
      REJECT_PARAM: "actions/:id/reject",
      PROPOSED_SUBPATH: "actions/proposed",
      HISTORY_SUBPATH: "actions/history",
    },
  },
  MCP: {
    BASE: "mcp",
    PATH: "/mcp",
  },
  HEALTH: {
    BASE: "health",
    V1: "api/v1/health",
  },
  AI: {
    CONVERSATIONS: "ai/conversations",
    CONVERSATION: (id: string) => `ai/conversations/${id}`,
    CONVERSATION_MESSAGES: (id: string) => `ai/conversations/${id}/messages`,
    CHAT: "ai/chat",
    INSIGHT: "ai/insight",
    SUGGEST_EMOJI: "ai/suggest-emoji",
  },
  ACCOUNTS: {
    BASE: "accounts",
    DETAIL: (id: string) => `accounts/${id}`,
    DEFAULT: (id: string) => `accounts/${id}/default`,
  },
  TRANSACTIONS: {
    BASE: "transactions",
    DETAIL: (id: string) => `transactions/${id}`,
    BULK: "transactions/bulk",
    TEMPLATE: "transactions/template",
  },
  BUDGETS: {
    BASE: "budgets",
    DETAIL: (id: string) => `budgets/${id}`,
  },
  GOALS: {
    BASE: "goals",
    DETAIL: (id: string) => `goals/${id}`,
    CONTRIBUTE: (id: string) => `goals/${id}/contribute`,
  },
  INVESTMENTS: {
    BASE: "investments",
    DETAIL: (id: string) => `investments/${id}`,
    VALUE: (id: string) => `investments/${id}/value`,
  },
  CATEGORIES: {
    BASE: "categories",
    DETAIL: (id: string) => `categories/${id}`,
    GROUPS: "categories/groups",
  },
  ANALYTICS: {
    DASHBOARD: "analytics/dashboard",
    MONTHLY: "analytics/monthly",
    CATEGORIES: "analytics/categories",
    HEALTH: "analytics/health",
    SAVINGS_TREND: "analytics/savings-trend",
  },
  INSIGHTS: {
    RECOMMENDATIONS: "insights/recommendations",
  },
  OPTIONS: {
    BASE: "options",
    CATEGORY: (cat: string) => `options/${cat}`,
  },
  MENU_ITEMS: {
    BASE: "menu-items",
  },
  SEARCH: {
    BASE: "search",
  },
  WORKSPACES: {
    BASE: "workspaces",
    DETAIL: (id: string) => `workspaces/${id}`,
    MEMBERS: (id: string) => `workspaces/${id}/members`,
    MEMBER: (workspaceId: string, memberId: string) =>
      `workspaces/${workspaceId}/members/${memberId}`,
    LEAVE: (id: string) => `workspaces/${id}/leave`,
    INVITATIONS: (id: string) => `workspaces/${id}/invitations`,
    INVITATION: (workspaceId: string, inviteId: string) =>
      `workspaces/${workspaceId}/invitations/${inviteId}`,
    MY_INVITATIONS: "workspaces/invitations/me",
    ACCEPT_INVITATION: (id: string) => `workspaces/invitations/${id}/accept`,
    REJECT_INVITATION: (id: string) => `workspaces/invitations/${id}/reject`,
  },
  NOTIFICATIONS: {
    BASE: "notifications",
    DETAIL: (id: string) => `notifications/${id}`,
    READ: (id: string) => `notifications/${id}/read`,
    READ_ALL: "notifications/read-all",
    UNREAD_COUNT: "notifications/unread-count",
  },
} as const;

export type ApiEndpointsCatalog = typeof API_ENDPOINTS;

/**
 * DevLab Central Portal SSO route paths, operational defaults, and application identifiers.
 * Single source of truth for SSO query parameters, default service URLs, and auth redirection routes.
 */
export const DEVLAB_CONFIG = {
  APP_ID: rootPkg.name,
  DEFAULT_WEB_PORT: 3001,
  DEFAULT_API_PORT: 4001,
  DEFAULT_PORTAL_WEB_PORT: 3000,
  DEFAULT_PORTAL_API_PORT: 4000,
  DEFAULT_WEB_URL: "http://localhost:3001",
  DEFAULT_API_URL: "http://localhost:4001",
  DEFAULT_API_BASE_URL: "http://localhost:4001/api/v1",
  DEFAULT_PORTAL_WEB_URL: "http://localhost:3000",
  DEFAULT_PORTAL_API_URL: "http://localhost:4000",
  PATHS: {
    LOGIN: "/login",
    REGISTER: "/register",
    FORGOT_PASSWORD: "/forgot-password",
    RESET_PASSWORD: "/reset-password",
  },
} as const;

export type DevLabConfigCatalog = typeof DEVLAB_CONFIG;

/**
 * Canonical DevLab AI Studio profile slugs consumed by FinAI frontend and backend.
 */
export enum StudioProfileSlug {
  ADVISOR = "fin-ai-advisor",
  INSIGHT = "fin-ai-insight",
  EMOJI = "fin-ai-emoji",
}

/**
 * DevLab AI Studio Gateway and Control-Plane API route paths.
 */
export const STUDIO_ENDPOINTS = {
  GATEWAY: {
    STREAM: "/api/v1/gateway/runs/stream",
    EVENTS: (runId: string, afterSeq: number) =>
      `/api/v1/gateway/runs/${encodeURIComponent(runId)}/events?afterSeq=${afterSeq}`,
    PAUSE: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/pause`,
    RESUME: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/resume`,
    CANCEL: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/cancel`,
    REDIRECT: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/redirect`,
    FEEDBACK: (runId: string) => `/api/v1/gateway/runs/${encodeURIComponent(runId)}/feedback`,
    CONFIRM_ACTION: (runId: string, actionId: string) =>
      `/api/v1/gateway/runs/${encodeURIComponent(runId)}/actions/${encodeURIComponent(actionId)}/confirm`,
    REJECT_ACTION: (runId: string, actionId: string) =>
      `/api/v1/gateway/runs/${encodeURIComponent(runId)}/actions/${encodeURIComponent(actionId)}/reject`,
  },
  APPS: {
    STARTER_PROMPTS: (appSlug: string, profileSlug: string) =>
      `/api/v1/apps/${encodeURIComponent(appSlug)}/profiles/${encodeURIComponent(profileSlug)}/starter-prompts`,
  },
} as const;

export type StudioEndpointsCatalog = typeof STUDIO_ENDPOINTS;
