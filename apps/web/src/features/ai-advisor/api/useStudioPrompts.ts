/**
 * @file apps/web/src/features/ai-advisor/api/useStudioPrompts.ts
 * @description Dynamic starter prompts hook resolving policies from DevLab AI Studio at runtime.
 * @module @fin-ai/web/features/ai-advisor/api/useStudioPrompts
 */

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  DEVLAB_CONFIG,
  QUERY_KEYS,
  STUDIO_ENDPOINTS,
  StorageKey,
  StudioProfileSlug,
} from "@fin-ai/shared-types";
import { STUDIO_URLS } from "@/lib/constants/studio.constants";
import { QUICK_ACTIONS } from "../constants";

export interface StudioResolvedStarterPrompt {
  label: string;
  prompt: string;
  icon?: string;
}

/** Hook resolving dynamic conversation starter prompts from Studio control plane. */
export function useStudioStarterPrompts(): string[] {
  const { data: resolvedProfile } = useQuery({
    queryKey: QUERY_KEYS.AI.STUDIO_PROFILE(DEVLAB_CONFIG.APP_ID, StudioProfileSlug.ADVISOR),
    enabled: Boolean(STUDIO_URLS.API),
    queryFn: async () => {
      if (!STUDIO_URLS.API) return null;
      const token = typeof window !== "undefined" ? localStorage.getItem(StorageKey.TOKEN) : null;
      if (!token) return null;
      try {
        const res = await fetch(
          `${STUDIO_URLS.API}${STUDIO_ENDPOINTS.APPS.STARTER_PROMPTS(DEVLAB_CONFIG.APP_ID, StudioProfileSlug.ADVISOR)}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        if (!res.ok) return null;
        const body = (await res.json()) as {
          data?: { starterPrompts?: StudioResolvedStarterPrompt[] };
        };
        return body?.data ?? null;
      } catch {
        return null;
      }
    },
    staleTime: 60_000,
  });

  return useMemo(() => {
    if (
      resolvedProfile?.starterPrompts &&
      Array.isArray(resolvedProfile.starterPrompts) &&
      resolvedProfile.starterPrompts.length > 0
    ) {
      return resolvedProfile.starterPrompts.map((p) => p.prompt);
    }
    return QUICK_ACTIONS.map((q) => q.message);
  }, [resolvedProfile]);
}
