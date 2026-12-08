"use client";

import { useCallback, useState } from "react";
import type {
  AgentConfirmation,
  AgentChatMessage,
  AgentActivity,
  AgentConfirmationStatus,
  AgentResolvedMode,
  AgentRunLogEntry,
} from "./agentTypes";
import {
  appendActivityReducer,
  appendConfirmationReducer,
  appendLogReducer,
  appendReasoningReducer,
  appendTextReducer,
  endStreamReducer,
  failStreamReducer,
  replaceTextReducer,
  resolveApprovalActivityReducer,
  setModeReducer,
  updateActivityReducer,
  updateConfirmationCardReducer,
} from "./agentMessageReducers";
import {
  updateConfirmationResultReducer,
  updateConfirmationStatusReducer,
} from "./agentConfirmationReducers";

/**
 * Owns the agent message list state and exposes immutable updater callbacks.
 * Core reducer logic lives in `agentMessageReducers.ts` (Rule 7 250-line rule).
 */
export function useAgentMessages() {
  const [messages, setMessages] = useState<AgentChatMessage[]>([]);

  const appendLog = useCallback((log: AgentRunLogEntry) => {
    setMessages((prev) => appendLogReducer(prev, log));
  }, []);

  const appendReasoning = useCallback((content: string) => {
    setMessages((prev) => appendReasoningReducer(prev, content));
  }, []);

  const appendText = useCallback((content: string) => {
    setMessages((prev) => appendTextReducer(prev, content));
  }, []);

  const replaceText = useCallback((content: string) => {
    setMessages((prev) => replaceTextReducer(prev, content));
  }, []);

  const appendActivity = useCallback((activity: AgentActivity) => {
    setMessages((prev) => appendActivityReducer(prev, activity));
  }, []);

  const updateActivity = useCallback((tool: string, patch: Partial<AgentActivity>) => {
    setMessages((prev) => updateActivityReducer(prev, tool, patch));
  }, []);

  const appendConfirmation = useCallback((confirmation: AgentConfirmation) => {
    setMessages((prev) => appendConfirmationReducer(prev, confirmation));
  }, []);

  const updateConfirmationStatus = useCallback(
    (actionId: string, status: AgentConfirmationStatus) => {
      setMessages((prev) => updateConfirmationStatusReducer(prev, actionId, status));
    },
    [],
  );

  const updateConfirmationResult = useCallback((actionId: string, result: unknown) => {
    setMessages((prev) => updateConfirmationResultReducer(prev, actionId, result));
  }, []);

  const updateConfirmationCard = useCallback(
    (actionId: string, card: import("@fin-ai/ai-engine").AgentCard, tool?: string) => {
      setMessages((prev) => updateConfirmationCardReducer(prev, actionId, card, tool));
    },
    [],
  );

  const resolveApprovalActivity = useCallback((actionId: string, patch: Partial<AgentActivity>) => {
    setMessages((prev) => resolveApprovalActivityReducer(prev, actionId, patch));
  }, []);

  const failStream = useCallback((errorText: string) => {
    setMessages((prev) => failStreamReducer(prev, errorText));
  }, []);

  const endStream = useCallback(() => {
    setMessages((prev) => endStreamReducer(prev));
  }, []);

  const setMode = useCallback((mode: AgentResolvedMode) => {
    setMessages((prev) => setModeReducer(prev, mode));
  }, []);

  const pushUserTurn = useCallback((question: string) => {
    setMessages((prev) => [...prev, { role: "user", text: question }]);
  }, []);

  const pushAssistantTurn = useCallback(() => {
    setMessages((prev) => [
      ...prev,
      { role: "assistant", text: "", streaming: true, activities: [], confirmations: [], logs: [] },
    ]);
  }, []);

  const replaceMessages = useCallback((next: AgentChatMessage[]) => {
    setMessages(next);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    portMethods: {
      appendLog,
      appendReasoning,
      appendText,
      replaceText,
      appendActivity,
      updateActivity,
      resolveApprovalActivity,
      appendConfirmation,
      updateConfirmationStatus,
      updateConfirmationResult,
      updateConfirmationCard,
      failStream,
      endStream,
    },
    appendLog,
    appendText,
    replaceText,
    appendActivity,
    updateActivity,
    resolveApprovalActivity,
    appendConfirmation,
    updateConfirmationStatus,
    updateConfirmationResult,
    updateConfirmationCard,
    failStream,
    endStream,
    setMode,
    pushUserTurn,
    pushAssistantTurn,
    replaceMessages,
    clearMessages,
  };
}
