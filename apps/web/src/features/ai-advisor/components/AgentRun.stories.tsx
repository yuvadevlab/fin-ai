import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AiProviderRole } from "@fin-ai/shared-types";
import { AgentRun } from "./AgentRun";
import {
  MOCK_AGENT_RUN_ADVISOR_ANALYSIS,
  MOCK_AGENT_RUN_BULK,
  MOCK_AGENT_RUN_PENDING,
  MOCK_INCOME_EXECUTED_CONFIRMATION,
} from "../../../stories/mocks/ai-advisor.mocks";

const meta: Meta<typeof AgentRun> = {
  title: "AI Advisor / AgentRun",
  component: AgentRun,
  args: {
    message: MOCK_AGENT_RUN_PENDING,
    onConfirmAction: fn(),
    onRejectAction: fn(),
    executingActionId: null,
  },
};

export default meta;
type Story = StoryObj<typeof AgentRun>;

export const SingleEntryConfirmation: Story = {};

export const MultipleEntriesBulkConfirmation: Story = {
  args: {
    message: MOCK_AGENT_RUN_BULK,
  },
};

export const AdvisorAnalysisMode: Story = {
  args: {
    message: MOCK_AGENT_RUN_ADVISOR_ANALYSIS,
  },
};

export const CompletedRun: Story = {
  args: {
    message: {
      ...MOCK_AGENT_RUN_PENDING,
      text: "Successfully recorded your **₹1,17,437** Salary income in **HDFC**.",
      activities: [
        {
          tool: "accounts.list",
          kind: "tool",
          status: "success",
          label: "Checked linked accounts",
          startedAt: 1000,
          completedAt: 1245,
        },
        {
          tool: "transactions.create",
          kind: "tool",
          status: "success",
          label: "Recorded ₹1,17,437 Salary",
          startedAt: 1300,
          completedAt: 1820,
        },
      ],
      confirmations: [MOCK_INCOME_EXECUTED_CONFIRMATION],
    },
  },
};

export const ErrorRun: Story = {
  args: {
    message: {
      role: "assistant",
      mode: AiProviderRole.AGENT,
      text: "",
      error: "Unable to resolve target account. Please select an active bank account and retry.",
      streaming: false,
      activities: [
        {
          tool: "accounts.list",
          kind: "tool",
          status: "error",
          label: "Account lookup failed",
          startedAt: 1000,
          completedAt: 1220,
        },
      ],
    },
  },
};
