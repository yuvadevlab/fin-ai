# FinAI — Dual-Lens Features & Screens Catalog

This catalog documents **100% of FinAI's authenticated workspace screens, auth flows, public SEO/marketing pages, and 20 NestJS API controllers** through two complementary lenses:

1. **User Perspective (Product & UX):** Route URL, target persona, step-by-step user flow, interactive controls, and UI states (loading, empty, validation, `403 AccessDeniedScreen`, and Portal maintenance kill-switch).
2. **Technical Perspective (End-to-End Trace):** Next.js App Router page → `apps/web/src/features/*` components & hooks → NestJS API controllers (`:4001`) → `PortalAuthGuard` + Workspace RBAC → Neon PostgreSQL (`Prisma`) + **DevLab AI Studio** Gateway (`:8002`) + MCP Server, plus Mermaid sequence diagrams.

> **Author & Contact:** [Yuva DevLab](mailto:yuva.devlab@gmail.com) (`yuva.devlab@gmail.com`)  
> **Related Docs:** [Root README](../../README.md) · [Architecture](../architecture.md) · [Deployment](../deployment.md) · [SSO & SEO Guide](../guides/sso-and-seo.md) · [Design System](../guides/design-system.md) · [Testing Standards](../guides/testing-standards.md)

---

## Feature Specification Modules

| Module                                                  | Covered Routes & Endpoints                                                                                                   | Spec Document                                                                  |
| :------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------- |
| **Authentication & Portal SSO**                         | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/*`, `/users/*`                                          | [auth-and-onboarding.md](./auth-and-onboarding.md)                             |
| **Dashboard, Financial Health, Search & Notifications** | `/dashboard`, `/health`, `/reports`, `/analytics/*`, `/insights/*`, `/search`, `/notifications/*`, `/menu-items`, `/options` | [dashboard-and-health.md](./dashboard-and-health.md)                           |
| **Accounts, Transactions & Categories**                 | `/accounts`, `/transactions`, `/categories`, `/accounts/*`, `/transactions/*`, `/categories/*`                               | [accounts-transactions-categories.md](./accounts-transactions-categories.md)   |
| **Budgets, Goals & Investments**                        | `/budgets`, `/goals`, `/investments`, `/budgets/*`, `/goals/*`, `/investments/*`                                             | [budgets-goals-investments.md](./budgets-goals-investments.md)                 |
| **AI Financial Advisor, Human-in-the-Loop Agent & MCP** | `/ai-advisor/[[...id]]`, `/ai/*`, `/agent/*`, `/mcp`                                                                         | [ai-advisor-and-mcp.md](./ai-advisor-and-mcp.md)                               |
| **Workspaces, Settings & Public Marketing**             | `/settings`, `/workspaces/*`, all 13 `(marketing)` routes                                                                    | [workspaces-settings-and-marketing.md](./workspaces-settings-and-marketing.md) |

---

## Complete Route Matrix

### Auth & Authenticated Workspace Routes

| Route                   | Route Group   | Feature Module                              | Spec                                                                           |
| :---------------------- | :------------ | :------------------------------------------ | :----------------------------------------------------------------------------- |
| `/login`                | `(auth)`      | `features/auth` + Portal SSO                | [auth-and-onboarding.md](./auth-and-onboarding.md)                             |
| `/register`             | `(auth)`      | `features/auth`                             | [auth-and-onboarding.md](./auth-and-onboarding.md)                             |
| `/forgot-password`      | `(auth)`      | `features/auth`                             | [auth-and-onboarding.md](./auth-and-onboarding.md)                             |
| `/reset-password`       | `(auth)`      | `features/auth`                             | [auth-and-onboarding.md](./auth-and-onboarding.md)                             |
| `/dashboard`            | `(dashboard)` | `features/dashboard`                        | [dashboard-and-health.md](./dashboard-and-health.md)                           |
| `/accounts`             | `(dashboard)` | `features/accounts`                         | [accounts-transactions-categories.md](./accounts-transactions-categories.md)   |
| `/transactions`         | `(dashboard)` | `features/transactions`                     | [accounts-transactions-categories.md](./accounts-transactions-categories.md)   |
| `/categories`           | `(dashboard)` | `features/categories`                       | [accounts-transactions-categories.md](./accounts-transactions-categories.md)   |
| `/budgets`              | `(dashboard)` | `features/budgets`                          | [budgets-goals-investments.md](./budgets-goals-investments.md)                 |
| `/goals`                | `(dashboard)` | `features/goals`                            | [budgets-goals-investments.md](./budgets-goals-investments.md)                 |
| `/investments`          | `(dashboard)` | `features/investments`                      | [budgets-goals-investments.md](./budgets-goals-investments.md)                 |
| `/health`               | `(dashboard)` | `features/health`                           | [dashboard-and-health.md](./dashboard-and-health.md)                           |
| `/ai-advisor/[[...id]]` | `(dashboard)` | `features/ai-advisor`                       | [ai-advisor-and-mcp.md](./ai-advisor-and-mcp.md)                               |
| `/reports`              | `(dashboard)` | `features/reports`                          | [dashboard-and-health.md](./dashboard-and-health.md)                           |
| `/settings`             | `(dashboard)` | `features/settings` + `features/workspaces` | [workspaces-settings-and-marketing.md](./workspaces-settings-and-marketing.md) |

### Public Marketing & SEO Routes (`(marketing)`)

All 13 public routes (`/`, `/features`, `/features/[slug]`, `/ai-financial-advisor`, `/budget-planning`, `/expense-tracking`, `/financial-goals`, `/wealth-management`, `/blog`, `/blog/[slug]`, `/about`, `/privacy-policy`, `/terms-of-service`) are documented in [workspaces-settings-and-marketing.md](./workspaces-settings-and-marketing.md).
