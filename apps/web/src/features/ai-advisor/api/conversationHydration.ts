import { apiClient } from "@/lib";
import { AgentChatRole, API_ENDPOINTS, MessageRole } from "@fin-ai/shared-types";
import type { AiConversation, AiMessage } from "./useConversations";
import { fetchConversationActions, type AgentActionHistoryItem } from "./agentActions";
import type { AgentChatMessage, AgentConfirmation } from "./agentTypes";
import { buildActionOutcomeSummary } from "../utils/actionOutcomeSummary";

/**
 * Hydrates stored conversation messages with their corresponding action confirmation cards.
 *
 * Resolves each action to the specific assistant message turn where it was proposed:
 * 1. Exact match via `message.metadata.actionIds` if available.
 * 2. Chronological turn matching: any action proposed between the previous assistant message
 *    (or turn start) and the subsequent user turn belongs to this assistant turn.
 * 3. Graceful fallback to the last assistant message if timestamps are absent.
 */
export function hydrateConversationMessages(
  convo: AiConversation,
  actions: AgentActionHistoryItem[],
): AgentChatMessage[] {
  const storedMessages: AiMessage[] = convo.messages ?? [];
  if (storedMessages.length === 0) return [];

  const baseMessages: AgentChatMessage[] = storedMessages.map((m) => {
    const metadata = m.metadata as { actionOutcomes?: string[] } | null | undefined;
    return {
      role: m.role === MessageRole.USER ? AgentChatRole.USER : AgentChatRole.ASSISTANT,
      text: m.content,
      ...(metadata?.actionOutcomes?.length ? { actionOutcomes: metadata.actionOutcomes } : {}),
    };
  });

  if (!actions || actions.length === 0) {
    return baseMessages;
  }

  // Find all assistant message indices
  const assistantIndices: number[] = [];
  for (let i = 0; i < storedMessages.length; i++) {
    if (storedMessages[i].role === MessageRole.ASSISTANT) {
      assistantIndices.push(i);
    }
  }

  if (assistantIndices.length === 0) {
    return baseMessages;
  }

  // If there's only 1 assistant message, all actions naturally belong to it
  if (assistantIndices.length === 1) {
    const targetIdx = assistantIndices[0];
    const confirmations = actions.map(toAgentConfirmation);
    baseMessages[targetIdx] = {
      ...baseMessages[targetIdx],
      confirmations,
      actionOutcomes: mergeOutcomes(baseMessages[targetIdx].actionOutcomes, confirmations),
    };
    return baseMessages;
  }

  // Map each assistant turn to its action time interval
  const turns = assistantIndices.map((idx, pos) => {
    const msg = storedMessages[idx];
    const prevAssistantIdx = pos > 0 ? assistantIndices[pos - 1] : -1;
    const startWindow =
      prevAssistantIdx >= 0 ? new Date(storedMessages[prevAssistantIdx].createdAt).getTime() : 0;

    const nextAssistantIdx = pos < assistantIndices.length - 1 ? assistantIndices[pos + 1] : -1;
    let endWindow = Infinity;
    if (nextAssistantIdx > 0) {
      for (let j = idx + 1; j <= nextAssistantIdx; j++) {
        if (storedMessages[j].role === MessageRole.USER) {
          endWindow = new Date(storedMessages[j].createdAt).getTime();
          break;
        }
      }
      if (endWindow === Infinity) {
        endWindow = new Date(storedMessages[nextAssistantIdx].createdAt).getTime();
      }
    }

    const explicitActionIds = new Set(msg.metadata?.actionIds ?? []);

    return {
      messageIndex: idx,
      startWindow,
      endWindow,
      explicitActionIds,
      confirmations: [] as AgentConfirmation[],
    };
  });

  const unassigned: AgentConfirmation[] = [];

  for (const action of actions) {
    const confirmation = toAgentConfirmation(action);

    // 1. Try explicit action ID match first
    const explicitTurn = turns.find((t) => t.explicitActionIds.has(action.actionId));
    if (explicitTurn) {
      explicitTurn.confirmations.push(confirmation);
      continue;
    }

    // 2. Try chronological turn matching
    if (action.createdAt) {
      const actionTime = new Date(action.createdAt).getTime();
      const matchedTurn = turns.find(
        (t) => actionTime > t.startWindow && actionTime <= t.endWindow,
      );
      if (matchedTurn) {
        matchedTurn.confirmations.push(confirmation);
        continue;
      }
    }

    // 3. Fallback: collect for the last assistant turn
    unassigned.push(confirmation);
  }

  if (unassigned.length > 0) {
    turns[turns.length - 1].confirmations.push(...unassigned);
  }

  for (const turn of turns) {
    if (turn.confirmations.length > 0) {
      baseMessages[turn.messageIndex] = {
        ...baseMessages[turn.messageIndex],
        confirmations: turn.confirmations,
        actionOutcomes: mergeOutcomes(
          baseMessages[turn.messageIndex].actionOutcomes,
          turn.confirmations,
        ),
      };
    }
  }

  return baseMessages;
}

function toAgentConfirmation(action: AgentActionHistoryItem): AgentConfirmation {
  return {
    actionId: action.actionId,
    tool: action.tool,
    card: {
      type: (action.card?.type as "confirmation") ?? "confirmation",
      title: action.card?.title ?? action.tool,
      rows: action.card?.rows,
    },
    status: action.status,
    result: action.result,
    outcomeSummary: buildActionOutcomeSummary(action),
  };
}

function mergeOutcomes(
  existing: string[] | undefined,
  confirmations: AgentConfirmation[],
): string[] {
  return [
    ...new Set([
      ...(existing ?? []),
      ...confirmations.flatMap((confirmation) =>
        confirmation.outcomeSummary ? [confirmation.outcomeSummary] : [],
      ),
    ]),
  ];
}

/**
 * Fetches conversation metadata and actions from the API and produces hydrated chat messages.
 */
export async function fetchAndHydrateConversation(id: string): Promise<AgentChatMessage[] | null> {
  const convo = await apiClient.get<AiConversation>(API_ENDPOINTS.AI.CONVERSATION(id));
  if (!convo) return null;
  const actions = await fetchConversationActions(convo.id).catch(() => []);
  return hydrateConversationMessages(convo, actions);
}
