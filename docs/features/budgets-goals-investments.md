# Budgets, Goals & Investments (Dual-Lens Spec)

Covers `/budgets`, `/goals`, `/investments`, `BudgetsController`, `GoalsController`, and `InvestmentsController` in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Budgets (`/budgets`)

### User Perspective (Product & UX)

- **Route:** `/budgets`
- **User Journey:**
  1. Displays active category/period budgets with spent vs. limit progress bars and warning indicators when approaching or exceeding 100%.
  2. Users can create, edit, or delete budgets scoped to the current workspace.
- **UI States:** Loading skeleton, over-budget alert styling, and empty state CTA.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/budgets/page.tsx` → `features/budgets/{api,components}`
- **Backend (`apps/api/src/modules/budgets/budgets.controller.ts`):**
  - `GET /budgets`, `GET /budgets/:id`, `POST /budgets`, `PATCH /budgets/:id`, `DELETE /budgets/:id`.

---

## 2. Financial Goals (`/goals`)

### User Perspective (Product & UX)

- **Route:** `/goals`
- **User Journey:**
  1. Tracks savings targets (e.g., Emergency Fund, House Down Payment) with target amount, current saved amount, target date, and completion percentage.
  2. Users can log direct contributions (`Contribute`) toward a goal, immediately updating progress bars and completion status.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/goals/page.tsx` → `features/goals/{api,components}`
- **Backend (`apps/api/src/modules/goals/goals.controller.ts`):**
  - `GET /goals`, `GET /goals/:id`, `POST /goals`, `PATCH /goals/:id`, `DELETE /goals/:id`
  - `POST /goals/:id/contribute` — Atomically increments `currentAmount` and logs contribution history.

---

## 3. Investment Portfolio (`/investments`)

### User Perspective (Product & UX)

- **Route:** `/investments`
- **User Journey:**
  1. Displays portfolio holdings across asset classes (equities, ETFs, crypto, fixed income, real estate) with cost basis, current market value, and unrealized gain/loss.
  2. Users can add holdings, edit metadata, or quickly update current market valuation (`Update Value`).

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/investments/page.tsx` → `features/investments/{api,components}`
- **Backend (`apps/api/src/modules/investments/investments.controller.ts`):**
  - `GET /investments`, `GET /investments/:id`, `POST /investments`, `PATCH /investments/:id`, `DELETE /investments/:id`
  - `PATCH /investments/:id/value` — Fast valuation update endpoint recalculating portfolio net worth.
