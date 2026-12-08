/**
 * @file apps/api/src/modules/ai/studio-gateway-client.service.ts
 * @description Delegates FinAI utility LLM calls (insights, emoji suggestions) to DevLab AI Studio Gateway
 * so all token usage, latency, cost, and provider telemetry are tracked centrally in Studio.
 */

import { Injectable } from "@nestjs/common";
import {
  ContentType,
  DEVLAB_CONFIG,
  FINAI_TIMINGS,
  HttpHeader,
  HttpMethod,
  STUDIO_ENDPOINTS,
  StudioProfileSlug,
} from "@fin-ai/shared-types";
import { loadApiConfig } from "@/config/api-config";

export interface StreamProfilePromptInput {
  profileSlug: StudioProfileSlug;
  prompt: string;
  authorization?: string;
  onToken?: (token: string) => void;
}

const STUDIO_APP_SLUG = DEVLAB_CONFIG.APP_ID;

@Injectable()
export class StudioGatewayClientService {
  private readonly studioGatewayUrl = loadApiConfig().studioGatewayUrl.replace(/\/+$/, "");

  async streamProfilePrompt(input: StreamProfilePromptInput): Promise<string> {
    const res = await fetch(`${this.studioGatewayUrl}${STUDIO_ENDPOINTS.GATEWAY.STREAM}`, {
      method: HttpMethod.POST,
      headers: {
        [HttpHeader.CONTENT_TYPE]: ContentType.JSON,
        ...(input.authorization ? { [HttpHeader.AUTHORIZATION]: input.authorization } : {}),
      },
      body: JSON.stringify({
        appSlug: STUDIO_APP_SLUG,
        profileSlug: input.profileSlug,
        prompt: input.prompt,
      }),
      signal: AbortSignal.timeout(FINAI_TIMINGS.AI_GATEWAY_STREAM_TIMEOUT_MS),
    });

    if (!res.ok || !res.body) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Studio Gateway HTTP ${res.status}: ${detail.slice(0, 200)}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") continue;

        let parsed: { type?: string; content?: string; delta?: string; error?: string };
        try {
          parsed = JSON.parse(raw) as {
            type?: string;
            content?: string;
            delta?: string;
            error?: string;
          };
        } catch {
          continue;
        }

        if (parsed.type === "error" || parsed.error) {
          throw new Error(parsed.error || "Studio Gateway stream error");
        }
        const chunk =
          parsed.type === "token"
            ? parsed.content
            : parsed.type === "text_delta"
              ? parsed.delta
              : undefined;
        if (chunk) {
          fullText += chunk;
          input.onToken?.(chunk);
        }
      }
    }

    return fullText;
  }
}
