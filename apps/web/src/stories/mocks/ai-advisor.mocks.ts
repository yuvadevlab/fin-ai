import {
  AgentCardType,
  AgentConfirmationStatus,
  AgentToolName,
  AiProviderRole,
  ConfirmationRowLabel,
  TransactionType,
} from "@fin-ai/shared-types";
import type { AgentChatMessage, AgentConfirmation } from "../../features/ai-advisor/api/agentTypes";
import { MOCK_BULK_CONFIRMATION } from "./ai-advisor-bulk.mocks";

export {
  MOCK_BULK_CONFIRMATION,
  MOCK_BULK_LARGE_CONFIRMATION,
  MOCK_BULK_MIXED_CONFIRMATION,
} from "./ai-advisor-bulk.mocks";

export const MOCK_EXPENSE_CONFIRMATION: AgentConfirmation = {
  actionId: "act-expense-1",
  tool: AgentToolName.TRANSACTIONS_CREATE,
  status: AgentConfirmationStatus.PENDING,
  card: {
    type: AgentCardType.CONFIRMATION,
    title: "Record transaction",
    rows: [
      [ConfirmationRowLabel.TYPE, TransactionType.EXPENSE],
      [ConfirmationRowLabel.AMOUNT, "₹10,000"],
      [ConfirmationRowLabel.DATE, "2027-01-01 (Jan 1st)"],
      [ConfirmationRowLabel.ACCOUNT, "HDFC"],
      [ConfirmationRowLabel.CATEGORY, "Rent"],
      [ConfirmationRowLabel.NOTES, "January apartment rent"],
    ],
  },
};

export const MOCK_INCOME_PENDING_CONFIRMATION: AgentConfirmation = {
  actionId: "act-income-pending-1",
  tool: AgentToolName.TRANSACTIONS_CREATE,
  status: AgentConfirmationStatus.PENDING,
  card: {
    type: AgentCardType.CONFIRMATION,
    title: "Record transaction",
    rows: [
      [ConfirmationRowLabel.TYPE, TransactionType.INCOME],
      [ConfirmationRowLabel.AMOUNT, "+₹1,17,437"],
      [ConfirmationRowLabel.DATE, "2027-01-01 (Jan 1st)"],
      [ConfirmationRowLabel.ACCOUNT, "HDFC"],
      [ConfirmationRowLabel.CATEGORY, "Salary"],
      [ConfirmationRowLabel.NOTES, "Monthly payroll credit"],
    ],
  },
};

export const MOCK_INCOME_EXECUTED_CONFIRMATION: AgentConfirmation = {
  actionId: "act-income-1",
  tool: AgentToolName.TRANSACTIONS_CREATE,
  status: AgentConfirmationStatus.EXECUTED,
  card: {
    type: AgentCardType.CONFIRMATION,
    title: "Record transaction",
    rows: [
      [ConfirmationRowLabel.TYPE, TransactionType.INCOME],
      [ConfirmationRowLabel.AMOUNT, "₹1,17,437"],
      [ConfirmationRowLabel.DATE, "2027-01-01 (Jan 1st)"],
      [ConfirmationRowLabel.ACCOUNT, "HDFC"],
      [ConfirmationRowLabel.CATEGORY, "Salary"],
      [ConfirmationRowLabel.NOTES, "Monthly payroll credit"],
    ],
  },
};

export const MOCK_TRANSFER_CONFIRMATION: AgentConfirmation = {
  actionId: "act-transfer-1",
  tool: AgentToolName.TRANSACTIONS_CREATE,
  status: AgentConfirmationStatus.PENDING,
  card: {
    type: AgentCardType.CONFIRMATION,
    title: "Record transaction",
    rows: [
      [ConfirmationRowLabel.TYPE, TransactionType.TRANSFER],
      [ConfirmationRowLabel.AMOUNT, "₹18,500"],
      [ConfirmationRowLabel.DATE, "2027-01-01"],
      [ConfirmationRowLabel.ACCOUNT, "HDFC Savings"],
      [ConfirmationRowLabel.TO_ACCOUNT, "HDFC Regalia Card"],
      [ConfirmationRowLabel.NOTES, "Monthly credit card bill settlement"],
    ],
  },
};

export const MOCK_BUDGET_CONFIRMATION: AgentConfirmation = {
  actionId: "act-budget-1",
  tool: AgentToolName.BUDGETS_UPDATE,
  status: AgentConfirmationStatus.PENDING,
  card: {
    type: AgentCardType.CONFIRMATION,
    title: "Update monthly budget",
    rows: [
      ["Category", "Groceries & Supermarket"],
      ["Monthly Limit", "₹12,000"],
      ["Period", "January 2027"],
    ],
  },
};

export const MOCK_EDITABLE_CONFIRMATION: AgentConfirmation = {
  ...MOCK_EXPENSE_CONFIRMATION,
  actionId: "act-editable-1",
  editableParams: [
    { key: "amount", label: "Amount (INR)", type: "number", value: 10000, required: true },
    { key: "notes", label: "Notes", type: "text", value: "January apartment rent" },
  ],
};

export const MOCK_AGENT_RUN_PENDING: AgentChatMessage = {
  role: "assistant",
  mode: AiProviderRole.AGENT,
  text: "Prepared a **₹10,000** Rent expense entry from **HDFC** for **Jan 1st, 2027**. Confirm below to save it.",
  streaming: false,
  activities: [
    {
      tool: "accounts.list",
      kind: "tool",
      status: "success",
      label: "Checked linked accounts",
      startedAt: 1000,
      completedAt: 1245,
    },
    {
      tool: AgentToolName.TRANSACTIONS_CREATE,
      kind: "tool",
      status: "running",
      label: "Awaiting confirmation to record ₹10,000 Rent",
      startedAt: 1300,
    },
  ],
  confirmations: [MOCK_EXPENSE_CONFIRMATION],
};

export const MOCK_AGENT_RUN_BULK: AgentChatMessage = {
  role: "assistant",
  mode: AiProviderRole.AGENT,
  text: "Parsed **3 entries** from your statement (`₹12,450` total). Review each item below before confirming.",
  streaming: false,
  activities: [
    {
      tool: "accounts.list",
      kind: "tool",
      status: "success",
      label: "Matched HDFC Savings account",
      startedAt: 1000,
      completedAt: 1180,
    },
    {
      tool: AgentToolName.TRANSACTIONS_BULK_CREATE,
      kind: "tool",
      status: "running",
      label: "Awaiting confirmation for 3 transactions",
      startedAt: 1200,
    },
  ],
  confirmations: [MOCK_BULK_CONFIRMATION],
};

export const MOCK_MARKDOWN_CASHFLOW = `### Monthly Cashflow Summary

You recorded **₹1,17,437** in income and **₹34,200** in expenses so far this month.

| Category | Spend | Budget |
| :--- | :--- | :--- |
| Rent | ₹10,000 | ₹10,000 |
| Groceries | ₹6,450 | ₹8,000 |
| Utilities | ₹2,150 | ₹3,000 |

- Keep emergency savings above **25%** of monthly income.`;

export const MOCK_AGENT_RUN_ADVISOR_ANALYSIS: AgentChatMessage = {
  role: "assistant",
  mode: AiProviderRole.CHAT,
  text: `**Net Cashflow Surplus: ₹83,237** (+18.4% vs last month)\n\n${MOCK_MARKDOWN_CASHFLOW}`,
  streaming: false,
  activities: [
    {
      tool: "analytics.cashflow",
      kind: "tool",
      status: "success",
      label: "Computed January 2027 cashflow summary",
      startedAt: 900,
      completedAt: 1420,
    },
  ],
};
