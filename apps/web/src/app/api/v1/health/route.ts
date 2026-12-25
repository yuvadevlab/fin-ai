/**
 * @file apps/web/src/app/api/v1/health/route.ts
 * @description Health probe route handler for FinAI Web frontend.
 * @module @fin-ai/web/api/v1/health
 */

import { NextResponse } from "next/server";
import { APP_ID } from "@/lib/app-constants";
import { APP_VERSION, BUILD_METADATA } from "@/lib/constants/version";

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: "ok",
    service: `${APP_ID}-web`,
    version: APP_VERSION,
    build: BUILD_METADATA,
    timestamp: new Date().toISOString(),
  });
}
