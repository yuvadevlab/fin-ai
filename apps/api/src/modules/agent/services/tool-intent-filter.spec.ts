import { describe, expect, it } from "vitest";
import { z } from "zod";
import { ToolAccessLevel } from "@fin-ai/shared-types";
import type { AgentTool } from "../agent.types";
import { selectToolsForTurn } from "./tool-intent-filter";

function fakeTool(name: string): AgentTool {
  return {
    name,
    description: name,
    access: ToolAccessLevel.READ,
    schema: z.object({}),
    execute: async () => ({}),
    confirmation: undefined,
    serialize: (v: unknown) => JSON.stringify(v),
    summarize: () => "",
  } as AgentTool;
}

const ALL_TOOLS = [
  fakeTool("transactions.create"),
  fakeTool("transactions.bulkCreate"),
  fakeTool("accounts.list"),
  fakeTool("accounts.create"),
  fakeTool("categories.list"),
  fakeTool("categories.resolve"),
  fakeTool("budgets.list"),
  fakeTool("budgets.update"),
  fakeTool("investments.list"),
  fakeTool("loans.list"),
  fakeTool("analytics.cashflow"),
];

describe("selectToolsForTurn", () => {
  it("narrows to core transaction tools for simple daily expense logging", () => {
    const result = selectToolsForTurn(ALL_TOOLS, [
      { role: "user", content: "Spent 150 on coffee" },
    ]);

    expect(result.isLightweightTxTurn).toBe(true);
    expect(result.allowedToolNames).toEqual(
      new Set([
        "transactions.create",
        "transactions.bulkCreate",
        "accounts.list",
        "categories.list",
        "categories.resolve",
      ]),
    );
  });

  it("includes domain tools when budgets or investments are mentioned", () => {
    const result = selectToolsForTurn(ALL_TOOLS, [
      { role: "user", content: "Check my groceries budget limit" },
    ]);

    expect(result.isLightweightTxTurn).toBe(false);
    expect(result.allowedToolNames?.has("budgets.list")).toBe(true);
    expect(result.allowedToolNames?.has("budgets.update")).toBe(true);
    expect(result.allowedToolNames?.has("investments.list")).toBe(false);
  });

  it("returns undefined (full catalog) for broad advisory queries", () => {
    const result = selectToolsForTurn(ALL_TOOLS, [
      { role: "user", content: "Give me a full portfolio summary and health audit" },
    ]);

    expect(result.isLightweightTxTurn).toBe(false);
    expect(result.allowedToolNames).toBeUndefined();
  });
});
