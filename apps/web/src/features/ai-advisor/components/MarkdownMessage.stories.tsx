import type { Meta, StoryObj } from "@storybook/react";
import { MarkdownMessage } from "./MarkdownMessage";
import { MOCK_MARKDOWN_CASHFLOW } from "../../../stories/mocks/ai-advisor.mocks";

const meta: Meta<typeof MarkdownMessage> = {
  title: "AI Advisor / MarkdownMessage",
  component: MarkdownMessage,
  args: {
    content: MOCK_MARKDOWN_CASHFLOW,
  },
};

export default meta;
type Story = StoryObj<typeof MarkdownMessage>;

export const CashflowSummary: Story = {};

export const ConciseReply: Story = {
  args: {
    content: "Your **HDFC Savings** balance is **₹1,96,428.46** after today's Rent entry.",
  },
};
