/**
 * @file apps/web/src/middleware.ts
 * @description Authentication edge middleware enforcing session checks and DevLab SSO redirect
 * via `@yuva-devlab/auth-client/next`.
 * @module @fin-ai/web/middleware
 */

import { NextResponse } from "next/server";
import { createDevLabMiddleware } from "@yuva-devlab/auth-client/next";
import { APP_ID, DEVLAB_PORTAL_WEB_URL } from "@/lib/app-constants";

const PUBLIC_MARKETING_ROUTES = [
  "/",
  "/features",
  "/expense-tracking",
  "/budget-planning",
  "/ai-financial-advisor",
  "/wealth-management",
  "/financial-goals",
  "/about",
  "/blog",
  "/privacy-policy",
  "/terms-of-service",
] as const;

const PUBLIC_MARKETING_PREFIXES = ["/blog/", "/features/"] as const;

/**
 * Enforces DevLab Portal SSO authentication on private routes while allowing anonymous
 * visitors and search crawlers on public marketing/SEO pages.
 */
export const middleware = createDevLabMiddleware({
  appId: APP_ID,
  portalWebUrl: DEVLAB_PORTAL_WEB_URL,
  nextResponse: NextResponse,
  publicRoutes: PUBLIC_MARKETING_ROUTES,
  publicRoutePrefixes: PUBLIC_MARKETING_PREFIXES,
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|opengraph-image|apple-icon|icon\\.svg|manifest\\.webmanifest|robots\\.txt|login|register|forgot-password|reset-password|.*\\..*).*)",
  ],
};
