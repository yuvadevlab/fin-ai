import type { Meta, StoryObj } from "@storybook/react";
import { HealthMetricCard } from "./HealthMetricCard";

const meta: Meta<typeof HealthMetricCard> = {
  title: "Health / HealthMetricCard",
  component: HealthMetricCard,
  args: {
    title: "Emergency Fund Runway",
    subtitle: "Months of essential expenses covered by liquid cash",
    score: 84,
    status: "on_track",
    current: 5.4,
    target: 6,
    unit: "months",
    nextAction: "Add ₹15,000 more to reach your full 6-month target.",
  },
};

export default meta;
type Story = StoryObj<typeof HealthMetricCard>;

export const OnTrack: Story = {};

export const AtRisk: Story = {
  args: {
    title: "Savings Rate",
    subtitle: "Percentage of monthly income retained after expenses",
    score: 42,
    status: "at_risk",
    current: 14,
    target: 30,
    unit: "%",
    nextAction: "Trim discretionary dining & shopping by ₹8,000/mo.",
  },
};
