# Authentication, Portal SSO & Onboarding (Dual-Lens Spec)

Covers `/login`, `/register`, `/forgot-password`, `/reset-password`, `AuthController`, and `UsersController` in `fin-ai`.

> **Back to Index:** [Features Catalog](./README.md) · [SSO & SEO Guide](../guides/sso-and-seo.md)

---

## 1. Sign In & Portal OIDC SSO (`/login`)

### User Perspective (Product & UX)

- **Route:** `/login`
- **User Journey:**
  1. Unauthenticated visitors clicking **Sign In** or navigating to `/dashboard` are routed through FinAI's Portal OIDC SSO flow (`GET /auth/sso-url`).
  2. Users sign in on **DevLab Portal** (`:3000` / `portal-yuvadevlab.vercel.app`) and return via OAuth2 Authorization Code + PKCE callback with an RS256 token.
  3. **Account Switch:** Clicking **Switch Account** in FinAI clears local session state and appends `prompt=login` when redirecting to Portal.
- **UI States:**
  - **Loading:** Auth guard spinner while exchanging PKCE code / validating RS256 JWT.
  - **`403 AccessDeniedScreen`:** If the Portal user does not have `fin-ai` assigned in `UserAppAccess`, FinAI renders `AccessDeniedScreen` with a link back to Portal.
  - **Maintenance Screen:** If Portal's kill-switch marks `fin-ai` as `MAINTENANCE`, users see the maintenance banner instead of the workspace.

### Technical Perspective (End-to-End Trace)

- **Frontend:** `apps/web/src/app/(auth)/login/page.tsx` + `apps/web/src/features/auth/components/*`
- **Backend Endpoints:**
  - `GET /auth/sso-url` (`apps/api/src/modules/auth/auth.controller.ts`) — Builds the Portal `/oauth/authorize` URL with `client_id=fin-ai`, `redirect_uri`, `state`, and PKCE parameters.
  - `GET /auth/me` (`auth.controller.ts`) — Verifies the RS256 Bearer token via Portal JWKS, ensures `fin-ai` access claim, provisions/syncs the local FinAI user & default workspace, and returns active session context.
  - `GET /users/profile` & `PATCH /users/profile` (`users.controller.ts`) — Reads and updates user display preferences, currency, and timezone.

---

## 2. Register, Forgot Password & Reset Password

- **Routes:** `/register`, `/forgot-password`, `/reset-password`
- **Behavior:** Provides FinAI-branded entry points that integrate cleanly with DevLab Portal's central identity lifecycle (`/auth/register`, `/auth/forgot-password`, `/auth/reset-password`) so credentials remain unified across the ecosystem.
