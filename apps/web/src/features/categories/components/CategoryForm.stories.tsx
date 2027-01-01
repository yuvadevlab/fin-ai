import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { CategoryForm } from "./CategoryForm";

const meta: Meta<typeof CategoryForm> = {
  title: "Categories / CategoryForm",
  component: CategoryForm,
  args: {
    values: { name: "Groceries", icon: "🛒", group: "NEEDS" },
    errors: {},
    onChange: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof CategoryForm>;

export const Default: Story = {};
