import { describe, expect, it } from "vitest";
import { AGENT_TOOL_LIMITS } from "@fin-ai/shared-types";
import { paginateToolItems } from "./list-pagination.helper";

describe("paginateToolItems", () => {
  it("returns page metadata and the requested slice", () => {
    const result = paginateToolItems([1, 2, 3, 4, 5], 2, 2, "items");

    expect(result).toMatchObject({
      items: [3, 4],
      total: 5,
      returned: 2,
      page: 2,
      pageSize: 2,
      hasMore: true,
      truncated: true,
    });
    expect(result.notice).toContain("page=3");
  });

  it("clamps oversized pages and marks omitted items", () => {
    const result = paginateToolItems(
      Array.from({ length: AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE + 1 }, (_, index) => index),
      1,
      AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE + 10,
      "items",
    );

    expect(result.pageSize).toBe(AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE);
    expect(result.returned).toBe(AGENT_TOOL_LIMITS.MAX_RAW_PAGE_SIZE);
    expect(result.hasMore).toBe(true);
    expect(result.truncated).toBe(true);
  });

  it("does not mark a fully returned list as truncated", () => {
    const result = paginateToolItems([1, 2], 1, 20, "items");

    expect(result.hasMore).toBe(false);
    expect(result.truncated).toBe(false);
    expect(result.notice).toBeUndefined();
  });
});
