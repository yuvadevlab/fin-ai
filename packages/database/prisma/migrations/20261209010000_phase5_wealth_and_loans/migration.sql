-- CreateEnum
CREATE TYPE "GoalTrackingMode" AS ENUM ('LINKED_ACCOUNTS', 'LINKED_INVESTMENTS', 'TRANSACTION_LEDGER', 'MANUAL');

-- CreateEnum
CREATE TYPE "InvestmentPurpose" AS ENUM ('CORE_WEALTH', 'GOAL_LINKED', 'EMERGENCY_LIQUID', 'PERSONAL_TRADING');

-- CreateEnum
CREATE TYPE "LoanType" AS ENUM ('BANK_PERSONAL_LOAN', 'HOME_LOAN', 'AUTO_LOAN', 'EDUCATION_LOAN', 'CREDIT_CARD_LOAN', 'CREDIT_CARD_EMI', 'GOLD_LOAN', 'BORROWED_INFORMAL', 'LENT_RECEIVABLE');

-- CreateEnum
CREATE TYPE "RecurringFrequency" AS ENUM ('WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY');

-- AlterEnum
ALTER TYPE "TransactionType" ADD VALUE 'SELL';
ALTER TYPE "TransactionType" ADD VALUE 'DIVIDEND';
ALTER TYPE "TransactionType" ADD VALUE 'LOAN_REPAYMENT';

-- AlterTable
ALTER TABLE "accounts" ADD COLUMN "billing_cycle_day" INTEGER,
ADD COLUMN "credit_limit" DOUBLE PRECISION,
ADD COLUMN "due_date" INTEGER,
ADD COLUMN "statement_balance" DOUBLE PRECISION;

-- AlterTable
ALTER TABLE "goals" ADD COLUMN "tracking_mode" "GoalTrackingMode" NOT NULL DEFAULT 'MANUAL';

-- AlterTable
ALTER TABLE "investments" ADD COLUMN "last_synced_at" TIMESTAMP(3),
ADD COLUMN "purpose" "InvestmentPurpose" NOT NULL DEFAULT 'CORE_WEALTH',
ADD COLUMN "scheme_code" TEXT,
ADD COLUMN "units" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "goal_account_links" (
    "id" TEXT NOT NULL,
    "goal_id" TEXT NOT NULL,
    "account_id" TEXT NOT NULL,
    "allocation_pct" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "goal_account_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "goal_investment_links" (
    "id" TEXT NOT NULL,
    "goal_id" TEXT NOT NULL,
    "investment_id" TEXT NOT NULL,
    "allocation_pct" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "goal_investment_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loans" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "workspace_id" TEXT,
    "name" TEXT NOT NULL,
    "lender" TEXT,
    "type" "LoanType" NOT NULL,
    "principal_amount" DOUBLE PRECISION NOT NULL,
    "outstanding_balance" DOUBLE PRECISION NOT NULL,
    "interest_rate_annual" DOUBLE PRECISION NOT NULL,
    "tenure_months" INTEGER NOT NULL,
    "emi_amount" DOUBLE PRECISION NOT NULL,
    "start_date" TIMESTAMP(3) NOT NULL,
    "due_day_of_month" INTEGER,
    "linked_payment_account_id" TEXT,
    "linked_card_account_id" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "loans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "loan_payments" (
    "id" TEXT NOT NULL,
    "loan_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "workspace_id" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "principal_component" DOUBLE PRECISION NOT NULL,
    "interest_component" DOUBLE PRECISION NOT NULL,
    "payment_date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "loan_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recurring_bills" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "workspace_id" TEXT,
    "name" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "frequency" "RecurringFrequency" NOT NULL DEFAULT 'MONTHLY',
    "next_due_date" TIMESTAMP(3) NOT NULL,
    "account_id" TEXT,
    "category_id" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recurring_bills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "net_worth_snapshots" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "workspace_id" TEXT,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "assets_total" DOUBLE PRECISION NOT NULL,
    "liabilities_total" DOUBLE PRECISION NOT NULL,
    "net_worth" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "net_worth_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_configs" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "goal_account_links_goal_id_account_id_key" ON "goal_account_links"("goal_id", "account_id");
CREATE UNIQUE INDEX "goal_investment_links_goal_id_investment_id_key" ON "goal_investment_links"("goal_id", "investment_id");
CREATE INDEX "loans_user_id_idx" ON "loans"("user_id");
CREATE INDEX "loans_workspace_id_idx" ON "loans"("workspace_id");
CREATE INDEX "loan_payments_loan_id_idx" ON "loan_payments"("loan_id");
CREATE INDEX "loan_payments_user_id_idx" ON "loan_payments"("user_id");
CREATE INDEX "recurring_bills_user_id_idx" ON "recurring_bills"("user_id");
CREATE INDEX "recurring_bills_workspace_id_idx" ON "recurring_bills"("workspace_id");
CREATE INDEX "net_worth_snapshots_user_id_date_idx" ON "net_worth_snapshots"("user_id", "date");
CREATE INDEX "net_worth_snapshots_workspace_id_date_idx" ON "net_worth_snapshots"("workspace_id", "date");
CREATE UNIQUE INDEX "system_configs_key_key" ON "system_configs"("key");

-- AddForeignKey
ALTER TABLE "goal_account_links" ADD CONSTRAINT "goal_account_links_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "goal_account_links" ADD CONSTRAINT "goal_account_links_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "goal_investment_links" ADD CONSTRAINT "goal_investment_links_goal_id_fkey" FOREIGN KEY ("goal_id") REFERENCES "goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "goal_investment_links" ADD CONSTRAINT "goal_investment_links_investment_id_fkey" FOREIGN KEY ("investment_id") REFERENCES "investments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "loans" ADD CONSTRAINT "loans_linked_payment_account_id_fkey" FOREIGN KEY ("linked_payment_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "loans" ADD CONSTRAINT "loans_linked_card_account_id_fkey" FOREIGN KEY ("linked_card_account_id") REFERENCES "accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "loan_payments" ADD CONSTRAINT "loan_payments_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans"("id") ON DELETE CASCADE ON UPDATE CASCADE;
