/**
 * @file apps/api/src/common/constants/error-messages.constants.ts
 * @description Centralized domain, workspace, and agent error message constants.
 * @module @fin-ai/api/common/constants
 */

export const FINAI_ERROR_MESSAGES = {
  WORKSPACE_ACCESS_DENIED: "You do not have access to this workspace",
  WORKSPACE_NOT_FOUND: "Workspace not found",
  WORKSPACE_READ_ONLY: "This workspace is read-only for your role",
  AGENT_ACTION_NOT_FOUND: "Agent action not found",
  AGENT_ACTION_INPUT_INVALID: "Edited action values do not match the action requirements",
  AGENT_EDITED_PARAMS_INVALID: "Edited action parameters must be a flat object of primitive values",
  AGENT_BULK_EDIT_UNSUPPORTED: "Edited parameters are not supported for bulk confirmations",
  CATEGORY_ALREADY_EXISTS: "Category with this name already exists",
} as const;
