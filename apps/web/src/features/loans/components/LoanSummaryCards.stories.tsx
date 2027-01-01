import type { Meta, StoryObj } from "@storybook/react";
import { LoanSummaryCards } from "./LoanSummaryCards";
import { MOCK_LOANS_SUMMARY } from "../../../stories/mocks/finance.mocks";

const meta: Meta<typeof LoanSummaryCards> = {
  title: "Loans / LoanSummaryCards",
  component: LoanSummaryCards,
  args: {
    isLoading: false,
    isError: false,
    data: MOCK_LOANS_SUMMARY,
  },
};

export default meta;
type Story = StoryObj<typeof LoanSummaryCards>;

export const Loaded: Story = {};

export const Loading: Story = {
  args: {
    isLoading: true,
    data: undefined,
  },
};

export const ErrorState: Story = {
  args: {
    isError: true,
    data: undefined,
  },
};
