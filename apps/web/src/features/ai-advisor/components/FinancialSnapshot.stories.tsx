import type { Meta, StoryObj } from "@storybook/react";
import { FinancialSnapshot } from "./FinancialSnapshot";

const meta: Meta<typeof FinancialSnapshot> = {
  title: "AI Advisor / FinancialSnapshot",
  component: FinancialSnapshot,
};

export default meta;
type Story = StoryObj<typeof FinancialSnapshot>;

export const DefaultLoading: Story = {};
