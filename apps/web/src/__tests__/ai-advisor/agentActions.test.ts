import { beforeEach, describe, expect, it, vi } from "vitest";
import { API_ENDPOINTS } from "@fin-ai/shared-types";
import { confirmAgentAction } from "@/features/ai-advisor/api/agentActions";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock("@/lib", () => ({
  apiClient: { post },
}));

describe("confirmAgentAction", () => {
  beforeEach(() => {
    post.mockReset();
  });

  it("sends edited parameters in the confirmation request", async () => {
    post.mockResolvedValue({ result: { id: "transaction-1" } });

    await confirmAgentAction("action-1", { amount: 450, note: "Updated" });

    expect(post).toHaveBeenCalledWith(API_ENDPOINTS.AGENT.CONFIRM_ACTION("action-1"), {
      editedParams: { amount: 450, note: "Updated" },
    });
  });

  it("preserves item-index confirmation without an edit payload", async () => {
    post.mockResolvedValue({ itemIndex: 2 });

    await confirmAgentAction("action-1", undefined, 2);

    expect(post).toHaveBeenCalledWith(API_ENDPOINTS.AGENT.CONFIRM_ACTION("action-1"), {
      itemIndex: 2,
    });
  });
});
