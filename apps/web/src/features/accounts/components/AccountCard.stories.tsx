import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { AccountCard } from "./AccountCard";
import {
  MOCK_BANK_ACCOUNT,
  MOCK_CREDIT_CARD_ACCOUNT,
  MOCK_WALLET_ACCOUNT,
} from "../../../stories/mocks/finance.mocks";

const meta: Meta<typeof AccountCard> = {
  title: "Accounts / AccountCard",
  component: AccountCard,
  args: {
    account: MOCK_BANK_ACCOUNT,
    accounts: [MOCK_BANK_ACCOUNT, MOCK_CREDIT_CARD_ACCOUNT, MOCK_WALLET_ACCOUNT],
    isReadOnly: false,
    onSetDefault: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onPayCard: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof AccountCard>;

export const DefaultBank: Story = {};

export const CreditCard: Story = {
  args: {
    account: MOCK_CREDIT_CARD_ACCOUNT,
  },
};

export const DigitalWallet: Story = {
  args: {
    account: MOCK_WALLET_ACCOUNT,
  },
};

export const ReadOnly: Story = {
  args: {
    isReadOnly: true,
  },
};
