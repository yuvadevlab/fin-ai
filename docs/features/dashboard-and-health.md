# Dashboard, Financial Health, Reports, Search & Notifications (Dual-Lens Spec)

Covers `/dashboard`, `/health`, `/reports`, `AnalyticsController`, `InsightsController`, `SearchController`, `NotificationsController`, `MenuItemsController`, and `OptionsController` in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [Architecture](../architecture.md)

---

## 1. Executive Dashboard (`/dashboard`)

### User Perspective (Product & UX)

- **Route:** `/dashboard`
- **User Journey:**
  1. Displays net worth summary, total income vs. expenses, savings rate, recent transactions, budget utilization progress, and goal milestones for the active workspace.
  2. Interactive charts break down monthly cashflow (`monthly`) and spending by category (`categories`).
  3. **Global Command Search (`features/search`):** Lets users search across accounts, transactions, budgets, goals, and investments from the header.
  4. **Notifications Bell (`features/notifications`):** Shows unread alerts (budget thresholds, workspace invitations, agent action proposals) with **Mark Read** and **Mark All Read**.
- **UI States:** Loading skeletons per widget, empty onboarding cards for new workspaces, and workspace-scoped live updates when switching workspaces.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/dashboard/page.tsx` → `features/dashboard/{api,components}`, `features/search/{api,components}`, `features/notifications/api`
- **Backend Endpoints:**
  - `GET /analytics/dashboard` (`analytics.controller.ts`) — Aggregated KPIs for the active workspace (`X-Workspace-Id`).
  - `GET /analytics/monthly` — Time-series income/expense buckets.
  - `GET /analytics/categories` — Category spend breakdown.
  - `GET /analytics/savings-trend` — Multi-month savings trajectory.
  - `GET /search` (`search.controller.ts`) — Cross-entity workspace search.
  - `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `POST /notifications/read-all` (`notifications.controller.ts`).
  - `GET /menu-items` (`menu-items.controller.ts`) & `GET /options`, `GET /options/:category` (`options.controller.ts`) — Dynamic navigation and enum/dropdown metadata.

---

## 2. Financial Health Score & Insights (`/health`)

### User Perspective (Product & UX)

- **Route:** `/health`
- **User Journey:** Computes a composite Financial Health Score across emergency fund runway, debt-to-income/utilization, savings rate, and portfolio diversification, paired with AI-generated recommendations.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/health/page.tsx` → `features/health/{components,constants}`
- **Backend:**
  - `GET /analytics/health` (`analytics.controller.ts`) — Calculates deterministic health pillars from workspace balances, transactions, budgets, and goals.
  - `GET /insights/recommendations` (`insights.controller.ts`) — Returns actionable financial recommendations.

---

## 3. Financial Reports (`/reports`)

### User Perspective (Product & UX)

- **Route:** `/reports`
- **User Journey:** Lets users review period-over-period income statements, category spend comparisons, and exportable financial summaries.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/reports/page.tsx` → `features/reports/components/*`
- **Backend:** Reuses `/analytics/monthly`, `/analytics/categories`, and `/analytics/savings-trend` scoped to the selected date range and workspace.
