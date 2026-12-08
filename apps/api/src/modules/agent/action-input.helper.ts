import { BadRequestException } from "@nestjs/common";
import { FINAI_ERROR_MESSAGES } from "@/common/constants/error-messages.constants";

/** Merges user edits into a stored action object before tool-schema validation. */
export function mergeAgentActionInput(actionInput: unknown, editedParams?: unknown): unknown {
  if (editedParams === undefined) return actionInput;
  if (!isRecord(actionInput) || !isRecord(editedParams)) {
    throw new BadRequestException(FINAI_ERROR_MESSAGES.AGENT_EDITED_PARAMS_INVALID);
  }
  if (
    !Object.values(editedParams).every(
      (value) =>
        typeof value === "string" ||
        typeof value === "boolean" ||
        (typeof value === "number" && Number.isFinite(value)),
    )
  ) {
    throw new BadRequestException(FINAI_ERROR_MESSAGES.AGENT_EDITED_PARAMS_INVALID);
  }
  return { ...actionInput, ...editedParams };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
