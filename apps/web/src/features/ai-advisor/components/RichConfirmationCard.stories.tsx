import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AgentConfirmationStatus } from "@fin-ai/shared-types";
import { RichConfirmationCard } from "./RichConfirmationCard";
import {
  MOCK_BUDGET_CONFIRMATION,
  MOCK_BULK_CONFIRMATION,
  MOCK_EDITABLE_CONFIRMATION,
  MOCK_EXPENSE_CONFIRMATION,
  MOCK_INCOME_EXECUTED_CONFIRMATION,
  MOCK_INCOME_PENDING_CONFIRMATION,
  MOCK_TRANSFER_CONFIRMATION,
} from "../../../stories/mocks/ai-advisor.mocks";

const meta: Meta<typeof RichConfirmationCard> = {
  title: "AI Advisor / RichConfirmationCard",
  component: RichConfirmationCard,
  args: {
    confirmation: MOCK_EXPENSE_CONFIRMATION,
    onConfirm: fn(),
    onReject: fn(),
    disabled: false,
    isExecuting: false,
  },
};

export default meta;
type Story = StoryObj<typeof RichConfirmationCard>;

export const ExpensePending: Story = {};

export const IncomePending: Story = {
  args: {
    confirmation: MOCK_INCOME_PENDING_CONFIRMATION,
  },
};

export const IncomeExecuted: Story = {
  args: {
    confirmation: MOCK_INCOME_EXECUTED_CONFIRMATION,
  },
};

export const TransferWithNotes: Story = {
  args: {
    confirmation: MOCK_TRANSFER_CONFIRMATION,
  },
};

export const EditableFields: Story = {
  args: {
    confirmation: MOCK_EDITABLE_CONFIRMATION,
  },
};

export const NonTransactionBudgetCard: Story = {
  args: {
    confirmation: MOCK_BUDGET_CONFIRMATION,
  },
};

export const MultipleEntriesDelegatedToCarousel: Story = {
  args: {
    confirmation: MOCK_BULK_CONFIRMATION,
  },
};

export const Executing: Story = {
  args: {
    isExecuting: true,
  },
};

export const Rejected: Story = {
  args: {
    confirmation: {
      ...MOCK_EXPENSE_CONFIRMATION,
      status: AgentConfirmationStatus.REJECTED,
    },
  },
};
