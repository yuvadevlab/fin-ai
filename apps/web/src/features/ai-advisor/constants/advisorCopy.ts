/**
 * @file apps/web/src/features/ai-advisor/constants/advisorCopy.ts
 * @description Centralized copy configuration mapping for AgentChat UI.
 * @module @fin-ai/web/features/ai-advisor/constants/advisorCopy
 */

import { UI_COPY } from "@/lib/ui-copy";

export const ADVISOR_CHAT_COPY = {
  defaultTitle: UI_COPY.ADVISOR.HEADER.NEW_CHAT_BUTTON,
  newThread: UI_COPY.ADVISOR.HEADER.NEW_CHAT_BUTTON,
  searchThreadsPlaceholder: UI_COPY.ADVISOR.DRAWER.TITLE,
  noThreads: UI_COPY.ADVISOR.DRAWER.EMPTY,
  untitledThread: UI_COPY.ADVISOR.DRAWER.UNTITLED_CHAT,
  emptyTitle: UI_COPY.ADVISOR.EMPTY_STATE.TITLE,
  emptyDescription: UI_COPY.ADVISOR.EMPTY_STATE.SUBTITLE,
  composerPlaceholder: UI_COPY.ADVISOR.COMPOSER.PLACEHOLDER,
  thinkingLabel: UI_COPY.ADVISOR.ACTIVITY_TIMELINE.THINKING,
  thoughtProcessLabel: UI_COPY.ADVISOR.ACTIVITY_TIMELINE.HEADER_TITLE,
  approveLabel: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CONFIRM_SINGLE,
  rejectLabel: UI_COPY.ADVISOR.CONFIRMATION_CAROUSEL.CANCEL_SINGLE,
  approvedLabel: UI_COPY.ADVISOR.CONFIRMATION_STATUS.RECORDED,
  rejectedLabel: UI_COPY.ADVISOR.CONFIRMATION_STATUS.CANCELLED,
  scrollToBottomLabel: UI_COPY.ADVISOR.FEED.JUMP_TO_LATEST,
  streamErrorFallback: UI_COPY.ADVISOR.ERROR_DESCRIPTION,
} as const;
