/**
 * @file apps/web/src/lib/constants/studio.constants.ts
 * @description Centralized DevLab AI Studio base URLs resolved from public environment variables.
 * @module @fin-ai/web/lib/constants/studio
 */

/**
 * Normalized base URLs for DevLab AI Studio Gateway and Control-Plane APIs.
 */
export const STUDIO_URLS = {
  GATEWAY: process.env.NEXT_PUBLIC_STUDIO_GATEWAY_URL?.replace(/\/+$/, "") ?? "",
  API: process.env.NEXT_PUBLIC_STUDIO_API_URL?.replace(/\/+$/, "") ?? "",
} as const;
