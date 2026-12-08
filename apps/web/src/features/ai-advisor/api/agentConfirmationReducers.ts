import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import type { AgentChatMessage } from "./agentTypes";

export function updateConfirmationStatusReducer(
  prev: AgentChatMessage[],
  actionId: string,
  status: AgentConfirmationStatus,
): AgentChatMessage[] {
  return prev.map((message) =>
    message.confirmations?.some((confirmation) => confirmation.actionId === actionId)
      ? {
          ...message,
          confirmations: message.confirmations.map((confirmation) =>
            confirmation.actionId === actionId ? { ...confirmation, status } : confirmation,
          ),
        }
      : message,
  );
}

export function updateConfirmationResultReducer(
  prev: AgentChatMessage[],
  actionId: string,
  result: unknown,
): AgentChatMessage[] {
  return prev.map((message) =>
    message.confirmations?.some((confirmation) => confirmation.actionId === actionId)
      ? {
          ...message,
          confirmations: message.confirmations.map((confirmation) =>
            confirmation.actionId === actionId ? { ...confirmation, result } : confirmation,
          ),
        }
      : message,
  );
}
