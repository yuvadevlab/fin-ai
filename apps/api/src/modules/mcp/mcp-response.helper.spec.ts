import { describe, expect, it } from "vitest";
import { AGENT_TOOL_LIMITS } from "@fin-ai/shared-types";
import { buildBoundedMcpToolResult } from "./mcp-response.helper";

describe("buildBoundedMcpToolResult", () => {
  it("preserves pagination metadata when bounding a large list response", () => {
    const result = buildBoundedMcpToolResult({
      total: 70,
      returned: 50,
      page: 1,
      pageSize: 50,
      hasMore: true,
      truncated: true,
      notice: "Continue with the next page.",
      records: "x".repeat(AGENT_TOOL_LIMITS.MAX_RESPONSE_CHARS),
    });

    expect(result.structuredContent).toMatchObject({
      total: 70,
      returned: 50,
      page: 1,
      pageSize: 50,
      hasMore: true,
      truncated: true,
    });
    expect(result.structuredContent.notice).toContain("Continue with the next page.");
    expect(result.structuredContent.notice).toContain("Output exceeded");
    expect(result.structuredContent.preview).toBeDefined();
  });
});
