/**
 * @file packages/shared-types/src/enums.ts
 * @description Canonical domain enums and lookup types for the FinAI monorepo.
 * @module @fin-ai/shared-types/enums
 */

import { DEVLAB_CONFIG } from "./endpoints";

/**
 * Types of financial accounts a user can link.
 */
export const AccountType = {
  BANK: "BANK",
  CREDIT_CARD: "CREDIT_CARD",
  WALLET: "WALLET",
  CASH: "CASH",
} as const;
export type AccountType = (typeof AccountType)[keyof typeof AccountType];

/**
 * Types of financial transactions.
 */
export const TransactionType = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
  TRANSFER: "TRANSFER",
  INVESTMENT: "INVESTMENT",
  GOAL: "GOAL",
  SELL: "SELL",
  DIVIDEND: "DIVIDEND",
  LOAN_REPAYMENT: "LOAN_REPAYMENT",
} as const;
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];

export const GoalTrackingMode = {
  LINKED_ACCOUNTS: "LINKED_ACCOUNTS",
  LINKED_INVESTMENTS: "LINKED_INVESTMENTS",
  TRANSACTION_LEDGER: "TRANSACTION_LEDGER",
  MANUAL: "MANUAL",
} as const;
export type GoalTrackingMode = (typeof GoalTrackingMode)[keyof typeof GoalTrackingMode];

export const InvestmentPurpose = {
  CORE_WEALTH: "CORE_WEALTH",
  GOAL_LINKED: "GOAL_LINKED",
  EMERGENCY_LIQUID: "EMERGENCY_LIQUID",
  PERSONAL_TRADING: "PERSONAL_TRADING",
} as const;
export type InvestmentPurpose = (typeof InvestmentPurpose)[keyof typeof InvestmentPurpose];

export const LoanType = {
  BANK_PERSONAL_LOAN: "BANK_PERSONAL_LOAN",
  HOME_LOAN: "HOME_LOAN",
  AUTO_LOAN: "AUTO_LOAN",
  EDUCATION_LOAN: "EDUCATION_LOAN",
  CREDIT_CARD_LOAN: "CREDIT_CARD_LOAN",
  CREDIT_CARD_EMI: "CREDIT_CARD_EMI",
  GOLD_LOAN: "GOLD_LOAN",
  BORROWED_INFORMAL: "BORROWED_INFORMAL",
  LENT_RECEIVABLE: "LENT_RECEIVABLE",
} as const;
export type LoanType = (typeof LoanType)[keyof typeof LoanType];

export const RecurringFrequency = {
  WEEKLY: "WEEKLY",
  MONTHLY: "MONTHLY",
  QUARTERLY: "QUARTERLY",
  YEARLY: "YEARLY",
} as const;
export type RecurringFrequency = (typeof RecurringFrequency)[keyof typeof RecurringFrequency];

/**
 * Form-level transaction kind used on client forms and filters.
 */
export const TransactionKind = {
  EXPENSE: "expense",
  INCOME: "income",
  TRANSFER: "transfer",
  INVESTMENT: "investment",
  GOAL: "goal",
} as const;
export type TransactionKind = (typeof TransactionKind)[keyof typeof TransactionKind];

/** Budget health status — computed by comparing spending against the limit. */
export const BudgetStatus = {
  ON_TRACK: "ON_TRACK",
  NEAR_LIMIT: "NEAR_LIMIT",
  AT_LIMIT: "AT_LIMIT",
  OVER: "OVER",
} as const;
export type BudgetStatus = (typeof BudgetStatus)[keyof typeof BudgetStatus];

export const GoalType = {
  EMERGENCY_FUND: "EMERGENCY_FUND",
  OBLIGATION: "OBLIGATION",
  LIFESTYLE: "LIFESTYLE",
  PERSONAL: "PERSONAL",
} as const;
export type GoalType = (typeof GoalType)[keyof typeof GoalType];

export const MessageRole = {
  USER: "USER",
  ASSISTANT: "ASSISTANT",
  SYSTEM: "SYSTEM",
} as const;
export type MessageRole = (typeof MessageRole)[keyof typeof MessageRole];

export const AssetClass = {
  MUTUAL_FUND: "MUTUAL_FUND",
  STOCK: "STOCK",
  FIXED_DEPOSIT: "FIXED_DEPOSIT",
  GOLD: "GOLD",
  EPF: "EPF",
  PPF: "PPF",
  REAL_ESTATE: "REAL_ESTATE",
  CRYPTO: "CRYPTO",
  OTHER: "OTHER",
} as const;
export type AssetClass = (typeof AssetClass)[keyof typeof AssetClass];

export const NotificationType = {
  BUDGET_WARNING: "BUDGET_WARNING",
  BUDGET_EXCEEDED: "BUDGET_EXCEEDED",
  GOAL_COMPLETED: "GOAL_COMPLETED",
  GOAL_MILESTONE: "GOAL_MILESTONE",
  AI_INSIGHT: "AI_INSIGHT",
  SYSTEM: "SYSTEM",
  WORKSPACE_INVITATION: "WORKSPACE_INVITATION",
  WORKSPACE_UPDATE: "WORKSPACE_UPDATE",
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const ReferenceOptionCategory = {
  TRANSACTION_TYPE: "TRANSACTION_TYPE",
  ASSET_CLASS: "ASSET_CLASS",
  GOAL_TYPE: "GOAL_TYPE",
  ACCOUNT_TYPE: "ACCOUNT_TYPE",
  APP_CONFIG: "APP_CONFIG",
} as const;
export type ReferenceOptionCategory =
  (typeof ReferenceOptionCategory)[keyof typeof ReferenceOptionCategory];

/** Agent execution mode determining tool loop availability */
export const AgentMode = {
  AGENT: "agent",
  CHAT: "chat",
} as const;
export type AgentMode = (typeof AgentMode)[keyof typeof AgentMode];

/** Status of proposed agent actions awaiting confirmation or executed */
export const AgentActionStatus = {
  PROPOSED: "PROPOSED",
  EXECUTED: "EXECUTED",
  REJECTED: "REJECTED",
  EXPIRED: "EXPIRED",
  FAILED: "FAILED",
} as const;
export type AgentActionStatus = (typeof AgentActionStatus)[keyof typeof AgentActionStatus];

/** Presentation card categories returned during conversational turns */
export const AgentCardType = {
  INSIGHT: "insight",
  TABLE: "table",
  CONFIRMATION: "confirmation",
  BULK_CONFIRMATION: "bulk_confirmation",
  ENTITY: "entity",
} as const;
export type AgentCardType = (typeof AgentCardType)[keyof typeof AgentCardType];

/** Lifecycle execution phases emitted during SSE stream */
export const ExecutionPhase = {
  LOADING_CONTEXT: "loading_context",
  MODEL_TURN: "model_turn",
  AGENT_LOOP: "agent_loop",
  SYNTHESIZING: "synthesizing",
} as const;
export type ExecutionPhase = (typeof ExecutionPhase)[keyof typeof ExecutionPhase];

/** Browser local and session storage keys used across client applications */
export const StorageKey = {
  TOKEN: `${DEVLAB_CONFIG.APP_ID}_token`,
  USER: `${DEVLAB_CONFIG.APP_ID}_user`,
  WORKSPACE_ID: `${DEVLAB_CONFIG.APP_ID}_workspace_id`,
  THEME: `${DEVLAB_CONFIG.APP_ID}_theme`,
  APPEARANCE: `${DEVLAB_CONFIG.APP_ID}_appearance`,
  SIDEBAR: `${DEVLAB_CONFIG.APP_ID}_sidebar_collapsed`,
  CHAT_CACHE_PREFIX: `${DEVLAB_CONFIG.APP_ID}_chat_cache_`,
  ACTIVE_CONVERSATION: `${DEVLAB_CONFIG.APP_ID}_active_conversation_id`,
  DEVLAB_ACCESS_TOKEN: "devlab_access_token",
  DEVLAB_AUTH_TOKEN: "devlab_auth_token",
  DEVLAB_AUTH_USER: "devlab_auth_user",
} as const;
export type StorageKey = (typeof StorageKey)[keyof typeof StorageKey];

/** Server-Sent Event stream event types emitted during agent execution */
export const AgentStreamEventType = {
  RUN: "run",
  PHASE: "phase",
  MODE: "mode",
  LOG: "log",
  REASONING: "reasoning",
  CONVERSATION: "conversation",
  TITLE: "title",
  TEXT: "text",
  TOKEN: "token",
  TOKEN_REPLACE: "token_replace",
  TOOL_START: "tool_start",
  TOOL_END: "tool_end",
  TOOL_CALL: "tool_call",
  TOOL_RESULT: "tool_result",
  CARD: "card",
  CONFIRMATION: "confirmation",
  CONFIRMATION_REQUIRED: "confirmation_required",
  ACTION_UPDATED: "action_updated",
  ACTION_RESULT: "action_result",
  STATUS: "status",
  USAGE: "usage",
  ERROR: "error",
  DONE: "done",
} as const;
export type AgentStreamEventType = (typeof AgentStreamEventType)[keyof typeof AgentStreamEventType];

/** Phase progression boundary states */
export const PhaseStatus = {
  START: "start",
  END: "end",
} as const;
export type PhaseStatus = (typeof PhaseStatus)[keyof typeof PhaseStatus];

/** Query search parameter identifiers consumed across routes and endpoints */
export const SEARCH_PARAMS = {
  PAGE: "page",
  MONTHS: "months",
  CATEGORY: "category",
  CONVERSATION_ID: "conversationId",
  QUERY: "q",
  REDIRECT: "redirect",
  APP: "app",
  TOKEN: "token",
  ACCESS_TOKEN: "access_token",
  PROMPT: "prompt",
  ERROR: "error",
  AUTH_ERROR: "auth_error",
  SESSION_EXPIRED: "session_expired",
  SECTION: "section",
  TAB: "tab",
  LIMIT: "limit",
} as const;
export type SearchParamKey = (typeof SEARCH_PARAMS)[keyof typeof SEARCH_PARAMS];

/** Standard URL query parameter keys for authentication and SSO handoffs */
export const AuthQueryParamKey = {
  REDIRECT: SEARCH_PARAMS.REDIRECT,
  APP: SEARCH_PARAMS.APP,
  TOKEN: SEARCH_PARAMS.TOKEN,
  ACCESS_TOKEN: SEARCH_PARAMS.ACCESS_TOKEN,
  PROMPT: SEARCH_PARAMS.PROMPT,
  ERROR: SEARCH_PARAMS.ERROR,
  AUTH_ERROR: SEARCH_PARAMS.AUTH_ERROR,
  SESSION_EXPIRED: SEARCH_PARAMS.SESSION_EXPIRED,
} as const;
export type AuthQueryParamKey = (typeof AuthQueryParamKey)[keyof typeof AuthQueryParamKey];

/** Canonical authentication prompt directives */
export const AuthPrompt = {
  LOGIN: "login",
  SELECT_ACCOUNT: "select_account",
  CONSENT: "consent",
} as const;
export type AuthPrompt = (typeof AuthPrompt)[keyof typeof AuthPrompt];

/** Canonical authentication error codes passed via query parameters */
export const AuthErrorCode = {
  SESSION_EXPIRED: "session_expired",
} as const;
export type AuthErrorCode = (typeof AuthErrorCode)[keyof typeof AuthErrorCode];
