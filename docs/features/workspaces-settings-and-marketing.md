# Workspaces, Settings & Public Marketing (Dual-Lens Spec)

Covers `/settings`, `WorkspacesController`, `WorkspacesMembersController`, `WorkspacesInvitationsController`, and all 13 `(marketing)` routes in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [SSO & SEO Guide](../guides/sso-and-seo.md)

---

## 1. Workspaces & Settings (`/settings`)

### User Perspective (Product & UX)

- **Route:** `/settings`
- **User Journey:**
  1. **Workspace Switcher & Creation:** Users can belong to multiple collaborative workspaces (Personal, Family, Business), create a new workspace, or rename/delete an owned workspace.
  2. **Member & Role Management:** Workspace owners/admins invite collaborators by email (`POST /workspaces/:id/invitations`), adjust member roles (`PATCH /workspaces/:workspaceId/members/:memberId`), remove members, or revoke pending invitations.
  3. **Invitations Inbox:** Invited users view pending invitations (`GET /workspaces/invitations/me`) and **Accept** or **Reject** them, or **Leave** a shared workspace (`POST /workspaces/:id/leave`).
  4. **Profile & Preferences:** Updates display name, default currency, and notification preferences (`PATCH /users/profile`).

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(dashboard)/settings/page.tsx` → `features/settings/{api,components}` + `features/workspaces/{api,components}`
- **Backend Endpoints:**
  - `workspaces.controller.ts`: `GET /workspaces`, `GET /workspaces/current`, `GET /workspaces/:id`, `POST /workspaces`, `PATCH /workspaces/:id`, `DELETE /workspaces/:id`.
  - `workspaces-members.controller.ts`: `GET /workspaces/:id/members`, `PATCH /workspaces/:workspaceId/members/:memberId`, `DELETE /workspaces/:workspaceId/members/:memberId`, `POST /workspaces/:id/leave`.
  - `workspaces-invitations.controller.ts`: `GET /workspaces/invitations/me`, `POST /workspaces/:id/invitations`, `POST /workspaces/invitations/:id/accept`, `POST /workspaces/invitations/:id/reject`, `DELETE /workspaces/:workspaceId/invitations/:id`.

---

## 2. Public Marketing & SEO Pages (`(marketing)`)

### User Perspective & SEO Architecture

All 13 public routes are statically/server-rendered for fast Core Web Vitals, rich OpenGraph/JSON-LD metadata, and organic discovery without requiring authentication:

| Route                                  | Purpose                                                                                          |
| :------------------------------------- | :----------------------------------------------------------------------------------------------- |
| `/`                                    | Primary FinAI landing page showcasing AI Advisor, budgets, goals, investments, and live previews |
| `/features`, `/features/[slug]`        | Comprehensive capability directory and individual feature deep-dives                             |
| `/ai-financial-advisor`                | Dedicated landing page for conversational AI & human-in-the-loop actions                         |
| `/budget-planning`                     | Dedicated landing page for smart category budgeting                                              |
| `/expense-tracking`                    | Dedicated landing page for transaction ledger & bulk CSV import                                  |
| `/financial-goals`                     | Dedicated landing page for savings milestones & contributions                                    |
| `/wealth-management`                   | Dedicated landing page for multi-asset investment tracking                                       |
| `/blog`, `/blog/[slug]`                | Editorial financial intelligence articles & product engineering posts                            |
| `/about`                               | Product mission, architecture highlights, and contact (`yuva.devlab@gmail.com`)                  |
| `/privacy-policy`, `/terms-of-service` | Legal & privacy commitments                                                                      |

### Technical Perspective (End-to-End Trace)

- **Pages:** `apps/web/src/app/(marketing)/**/page.tsx`
- **Feature Modules:** `apps/web/src/features/marketing/{components,context,data,services}`
- **SEO & Design System:** Detailed in [SSO & SEO Guide](../guides/sso-and-seo.md) and [Design System Guide](../guides/design-system.md).
