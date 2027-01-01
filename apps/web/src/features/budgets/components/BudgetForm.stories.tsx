import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { BudgetForm } from "./BudgetForm";
import { MOCK_BUDGET_CATEGORIES } from "../../../stories/mocks/finance.mocks";

const meta: Meta<typeof BudgetForm> = {
  title: "Budgets / BudgetForm",
  component: BudgetForm,
  args: {
    values: { categoryId: "cat-groceries", limit: "8000" },
    errors: {},
    onChange: fn(),
    categories: MOCK_BUDGET_CATEGORIES,
    onAddCategory: fn(),
    isEditMode: false,
  },
};

export default meta;
type Story = StoryObj<typeof BudgetForm>;

export const CreateMode: Story = {};

export const EditMode: Story = {
  args: {
    isEditMode: true,
    values: { categoryId: "cat-rent", limit: "10000" },
  },
};

export const WithValidationError: Story = {
  args: {
    values: { categoryId: "cat-groceries", limit: "0" },
    errors: { limit: "Monthly limit must be greater than zero." },
  },
};
