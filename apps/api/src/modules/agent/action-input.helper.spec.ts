import { BadRequestException } from "@nestjs/common";
import { AgentActionStatus } from "@fin-ai/database";
import { describe, expect, it, vi } from "vitest";
import type { Logger } from "@yuva-devlab/logger";
import type { PrismaService } from "@/modules/prisma/prisma.service";
import { FINAI_ERROR_MESSAGES } from "@/common/constants/error-messages.constants";
import type { AuditService } from "./audit.service";
import { executeActionConfirm } from "./action-execution.helper";
import { mergeAgentActionInput } from "./action-input.helper";
import type { ToolRegistry } from "./tool-registry";

describe("mergeAgentActionInput", () => {
  it("overrides stored values with edited values and preserves unedited fields", () => {
    expect(mergeAgentActionInput({ amount: 25, category: "Groceries" }, { amount: 40 })).toEqual({
      amount: 40,
      category: "Groceries",
    });
  });

  it("rejects non-object or non-primitive edited values", () => {
    expect(() => mergeAgentActionInput({ amount: 25 }, ["invalid"])).toThrow(
      new BadRequestException(FINAI_ERROR_MESSAGES.AGENT_EDITED_PARAMS_INVALID),
    );
    expect(() => mergeAgentActionInput({ amount: 25 }, { amount: { value: 40 } })).toThrow(
      new BadRequestException(FINAI_ERROR_MESSAGES.AGENT_EDITED_PARAMS_INVALID),
    );
  });

  it("leaves stored input unchanged when no edits were supplied", () => {
    const storedInput = { amount: 25 };
    expect(mergeAgentActionInput(storedInput)).toBe(storedInput);
  });

  it("validates and stores edited input before executing a confirmed action", async () => {
    const storedAction = {
      id: "action-1",
      userId: "user-1",
      conversationId: "conversation-1",
      status: AgentActionStatus.PROPOSED,
      tool: "transactions.create",
      input: { amount: 25, category: "Groceries" },
      expiresAt: new Date(Date.now() + 60_000),
    };
    const parse = vi.fn((input: unknown) => input);
    const execute = vi.fn().mockResolvedValue({ id: "transaction-1" });
    const findFirst = vi.fn().mockResolvedValue(storedAction);
    const update = vi.fn().mockResolvedValue({ id: storedAction.id });
    const registry = {
      get: vi.fn().mockReturnValue({ schema: { parse }, execute }),
    } as unknown as ToolRegistry;
    const prisma = {
      client: { agentAction: { findFirst, update } },
    } as unknown as PrismaService;
    const auditService = {
      record: vi.fn().mockResolvedValue(undefined),
    } as unknown as AuditService;
    const logger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    } as unknown as Logger;

    await executeActionConfirm(
      prisma,
      registry,
      auditService,
      logger,
      storedAction.id,
      storedAction.userId,
      { editedParams: { amount: 45 } },
    );

    expect(parse).toHaveBeenCalledWith({ amount: 45, category: "Groceries" });
    expect(execute).toHaveBeenCalledWith(
      { amount: 45, category: "Groceries" },
      expect.objectContaining({ userId: storedAction.userId }),
    );
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          input: { amount: 45, category: "Groceries" },
          status: AgentActionStatus.EXECUTED,
        }),
      }),
    );
  });
});
