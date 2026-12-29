/**
 * @file apps/web/src/app/api/access-requests/route.ts
 * @description Server proxy forwarding FinAI Early Access applications to DevLab Portal's
 * centralized /api/v1/access-requests endpoint. Removes local JSON file persistence.
 * @module @fin-ai/web/api/access-requests
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { APP_ID, DEVLAB_PORTAL_API_URL } from "@/lib/app-constants";

const AccessRequestSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().email("Invalid email address").max(150),
  primaryGoal: z.string().trim().min(1, "Primary focus is required").max(80),
  notes: z.string().trim().max(500).optional().default(""),
  company_url_catch: z.string().optional().default(""),
});

const PORTAL_ACCESS_REQUESTS_ENDPOINT = "/api/v1/access-requests";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const result = AccessRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Invalid form submission", details: result.error.flatten() },
        { status: 400 },
      );
    }

    const { name, email, primaryGoal, notes, company_url_catch } = result.data;

    // Honeypot defense: silent drop before forwarding upstream
    if (company_url_catch && company_url_catch.trim().length > 0) {
      return NextResponse.json({ success: true, queued: true }, { status: 200 });
    }

    const portalBase = DEVLAB_PORTAL_API_URL.replace(/\/+$/, "");
    const forwardedFor = request.headers.get("x-forwarded-for");

    const upstream = await fetch(`${portalBase}${PORTAL_ACCESS_REQUESTS_ENDPOINT}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(forwardedFor ? { "x-forwarded-for": forwardedFor } : {}),
      },
      body: JSON.stringify({
        appId: APP_ID,
        name,
        email,
        primaryGoal,
        notes,
        company_url_catch,
      }),
    });

    const payload = await upstream.json().catch(() => ({}));

    if (!upstream.ok) {
      return NextResponse.json(
        { error: payload?.message || "Unable to register access request right now." },
        { status: upstream.status },
      );
    }

    return NextResponse.json(payload, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error processing access request" },
      { status: 500 },
    );
  }
}
