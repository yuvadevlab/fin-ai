/**
 * @file apps/web/src/features/ai-advisor/api/useStudioPrompts.ts
 * @description Dynamic starter prompts hook resolving policies from DevLab AI Studio at runtime.
 * @module @fin-ai/web/features/ai-advisor/api/useStudioPrompts
 */

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUICK_ACTIONS } from "../constants";

const STUDIO_API_URL = process.env.NEXT_PUBLIC_STUDIO_API_URL?.replace(/\/+$/, "");

export interface StudioResolvedStarterPrompt {
  label: string;
  prompt: string;
  icon?: string;
}

/** Hook resolving dynamic conversation starter prompts from Studio control plane. */
export function useStudioStarterPrompts(): string[] {
  const { data: resolvedProfile } = useQuery({
    queryKey: ["studio-profile", "fin-ai", "finai-advisor"],
    enabled: Boolean(STUDIO_API_URL),
    queryFn: async () => {
      if (!STUDIO_API_URL) return null;
      try {
        const res = await fetch(
          `${STUDIO_API_URL}/api/v1/apps/fin-ai/profiles/finai-advisor/resolve`,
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
