import type { Meta, StoryObj } from "@storybook/react";
import { DashboardKpiCards } from "./DashboardKpiCards";
import {
  MOCK_DASHBOARD_STATS_DEFICIT,
  MOCK_DASHBOARD_STATS_HEALTHY,
} from "../../../stories/mocks/finance.mocks";

const meta: Meta<typeof DashboardKpiCards> = {
  title: "Dashboard / DashboardKpiCards",
  component: DashboardKpiCards,
  args: {
    stats: MOCK_DASHBOARD_STATS_HEALTHY,
  },
};

export default meta;
type Story = StoryObj<typeof DashboardKpiCards>;

export const HealthySurplus: Story = {};

export const HighSpendDeficit: Story = {
  args: {
    stats: MOCK_DASHBOARD_STATS_DEFICIT,
  },
};
