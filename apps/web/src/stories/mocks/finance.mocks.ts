import { AccountType, LoanType } from "@fin-ai/shared-types";
import type { Account } from "../../features/accounts/api";
import type { DashboardStats } from "../../features/dashboard/api";
import type { LoansSummaryResponse } from "../../features/loans/components/loan-types";

export const MOCK_BANK_ACCOUNT: Account = {
  id: "acc-hdfc-1",
  name: "HDFC Savings",
  type: AccountType.BANK,
  balance: 196428.46,
  currency: "INR",
  isDefault: true,
};

export const MOCK_CREDIT_CARD_ACCOUNT: Account = {
  id: "acc-card-1",
  name: "HDFC Regalia Card",
  type: AccountType.CREDIT_CARD,
  balance: -18500,
  currency: "INR",
  isDefault: false,
};

export const MOCK_WALLET_ACCOUNT: Account = {
  id: "acc-wallet-1",
  name: "UPI Lite Wallet",
  type: AccountType.WALLET,
  balance: 2450,
  currency: "INR",
  isDefault: false,
};

export const MOCK_BUDGET_CATEGORIES = [
  { label: "Groceries & Supermarket", value: "cat-groceries" },
  { label: "Rent", value: "cat-rent" },
  { label: "Dining Out", value: "cat-dining" },
];

export const MOCK_DASHBOARD_STATS_HEALTHY: DashboardStats = {
  netWorth: 1485000,
  monthlyIncome: 117437,
  lastMonthIncome: 112000,
  monthlyExpenses: 42300,
  lastMonthExpenses: 46800,
  savingsRate: 64.0,
  netCashFlow: 75137,
  accountCount: 4,
  goalCount: 3,
};

export const MOCK_DASHBOARD_STATS_DEFICIT: DashboardStats = {
  netWorth: 920000,
  monthlyIncome: 85000,
  lastMonthIncome: 92000,
  monthlyExpenses: 91500,
  lastMonthExpenses: 76000,
  savingsRate: 0,
  netCashFlow: -6500,
  accountCount: 3,
  goalCount: 2,
};

export const MOCK_LOANS_SUMMARY: LoansSummaryResponse = {
  totalOutstandingDebt: 420000,
  totalReceivables: 25000,
  monthlyEmiCommitment: 14800,
  loans: [
    {
      id: "loan-1",
      name: "Home Improvement Loan",
      lender: "HDFC Bank",
      type: LoanType.BANK_PERSONAL_LOAN,
      principalAmount: 600000,
      outstandingBalance: 420000,
      interestRateAnnual: 10.5,
      tenureMonths: 48,
      emiAmount: 14800,
      isActive: true,
    },
  ],
};
