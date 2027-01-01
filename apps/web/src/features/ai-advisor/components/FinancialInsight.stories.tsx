import type { Meta, StoryObj } from "@storybook/react";
import { FinancialInsight } from "./FinancialInsight";

const meta: Meta<typeof FinancialInsight> = {
  title: "AI Advisor / FinancialInsight",
  component: FinancialInsight,
  args: {
    text: "Net Savings this month: ₹48,250 (+18.4% vs last month after rent & groceries).",
  },
};

export default meta;
type Story = StoryObj<typeof FinancialInsight>;

export const Default: Story = {};
