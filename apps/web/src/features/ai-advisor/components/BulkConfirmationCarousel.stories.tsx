import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import { BulkConfirmationCarousel } from "./BulkConfirmationCarousel";
import {
  MOCK_BULK_CONFIRMATION,
  MOCK_BULK_LARGE_CONFIRMATION,
  MOCK_BULK_MIXED_CONFIRMATION,
} from "../../../stories/mocks/ai-advisor.mocks";

const meta: Meta<typeof BulkConfirmationCarousel> = {
  title: "AI Advisor / BulkConfirmationCarousel",
  component: BulkConfirmationCarousel,
  args: {
    confirmation: MOCK_BULK_CONFIRMATION,
    onConfirm: fn(),
    onReject: fn(),
    disabled: false,
    isExecuting: false,
  },
};

export default meta;
type Story = StoryObj<typeof BulkConfirmationCarousel>;

export const PendingBatch: Story = {};

export const TwoEntriesMixedTypes: Story = {
  args: {
    confirmation: MOCK_BULK_MIXED_CONFIRMATION,
  },
};

export const LargeBatchFiveEntries: Story = {
  args: {
    confirmation: MOCK_BULK_LARGE_CONFIRMATION,
  },
};

export const ExecutingBatch: Story = {
  args: {
    isExecuting: true,
  },
};

export const AllExecuted: Story = {
  args: {
    confirmation: {
      ...MOCK_BULK_CONFIRMATION,
      status: AgentConfirmationStatus.EXECUTED,
    },
  },
};

export const RejectedBatch: Story = {
  args: {
    confirmation: {
      ...MOCK_BULK_CONFIRMATION,
      status: AgentConfirmationStatus.REJECTED,
    },
  },
};
