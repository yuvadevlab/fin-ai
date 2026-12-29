/**
 * @file apps/web/src/app/llms.txt/route.ts
 * @description Curated machine-readable documentation manifest for AI search engines and knowledg-ai crawling.
 * @module @fin-ai/web/app/llms
 */

import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/lib/constants/seo.constants";
import { BLOG_POSTS } from "@/features/marketing/data/blog-posts";
import { FEATURES_REGISTRY } from "@/features/marketing/data/features-registry";

function fullUrl(path: string): string {
  return path === "/" ? SITE_CONFIG.BASE_URL : `${SITE_CONFIG.BASE_URL}${path}`;
}

export async function GET(): Promise<NextResponse> {
  const lines = [
    "# FinAI",
    "",
    "> AI-powered personal finance and wealth management platform with expense tracking, envelope budgeting, Gemini financial advisory, net worth tracking, and goal forecasting.",
    "",
    "## Core Public Pages",
    `- [Overview](${fullUrl("/")}): Product pillars, interactive dashboard preview, security standards, and FAQ.`,
    `- [Features](${fullUrl("/features")}): Complete catalog of FinAI personal finance capabilities.`,
    `- [Expense Tracking](${fullUrl("/expense-tracking")}): Automated categorization and transaction ledger.`,
    `- [Budget Planning](${fullUrl("/budget-planning")}): Envelope budgets and monthly spend limits.`,
    `- [AI Financial Advisor](${fullUrl("/ai-financial-advisor")}): Gemini-powered personalized financial guidance.`,
    `- [Wealth Management](${fullUrl("/wealth-management")}): Net worth, investments, and portfolio tracking.`,
    `- [Financial Goals](${fullUrl("/financial-goals")}): Savings targets and multi-year forecasting.`,
    `- [About](${fullUrl("/about")}): Engineering standards and mission.`,
    "",
    "## Feature Deep Dives",
    ...FEATURES_REGISTRY.map(
      (feature) =>
        `- [${feature.title}](${fullUrl(`/features/${feature.slug}`)}): ${feature.description}`,
    ),
    "",
    "## Educational Guides",
    ...BLOG_POSTS.map(
      (post) => `- [${post.title}](${fullUrl(`/blog/${post.slug}`)}): ${post.description}`,
    ),
    "",
    "## Policies",
    `- [Privacy Policy](${fullUrl("/privacy-policy")})`,
    `- [Terms of Service](${fullUrl("/terms-of-service")})`,
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
