# Accounts, Transactions & Categories (Dual-Lens Spec)

Covers `/accounts`, `/transactions`, `/categories`, `AccountsController`, `TransactionsController`, and `CategoriesController` in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Financial Accounts (`/accounts`)

### User Perspective (Product & UX)

- **Route:** `/accounts`
- **User Journey:**
  1. Displays checking, savings, credit, cash, and investment accounts with current balances and default-account indicator.
  2. Users can create a new account, edit details, mark an account as **Default** (pre-selected in new transaction forms), or delete an unused account.
- **UI States:** Loading skeleton, empty state CTA, and confirmation before deleting an account.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/accounts/page.tsx` → `features/accounts/{api,components}`
- **Backend (`apps/api/src/modules/accounts/accounts.controller.ts`):**
  - `GET /accounts`, `GET /accounts/:id`, `POST /accounts`, `PATCH /accounts/:id`, `PATCH /accounts/:id/default`, `DELETE /accounts/:id`.

---

## 2. Transactions Ledger & Bulk Import (`/transactions`)

### User Perspective (Product & UX)

- **Route:** `/transactions`
- **User Journey:**
  1. **Filter & Search Ledger:** Filter by account, category, transaction type (`INCOME`, `EXPENSE`, `TRANSFER`), and date range.
  2. **Create / Edit / Delete:** Add individual transactions with category auto-suggestions or edit/delete existing rows.
  3. **Bulk CSV/Template Import:** Download the import template (`GET /transactions/template`), upload/map rows, and commit in bulk (`POST /transactions/bulk`).
- **UI States:** Paginated table, bulk-upload validation preview, loading state, and empty ledger state.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/transactions/page.tsx` → `features/transactions/{api,components,hooks,utils}`
- **Backend (`apps/api/src/modules/transactions/transactions.controller.ts`):**
  - `GET /transactions`, `GET /transactions/:id`, `POST /transactions`, `PATCH /transactions/:id`, `DELETE /transactions/:id`
  - `GET /transactions/template` — Generates downloadable import template.
  - `POST /transactions/bulk` — Validates and inserts batched transactions atomically, updating linked account balances.

---

## 3. Categories & Groups (`/categories`)

### User Perspective (Product & UX)

- **Route:** `/categories`
- **User Journey:** Organize income and expense categories into logical groups with custom colors and AI-suggested emojis (`GET /ai/suggest-emoji`).

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/categories/page.tsx` → `features/categories/{api,components}`
- **Backend (`apps/api/src/modules/categories/categories.controller.ts`):**
  - `GET /categories/groups`, `GET /categories`, `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id`.
