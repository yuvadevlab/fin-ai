import { describe, expect, it, vi } from "vitest";
import { PrismaService } from "@/modules/prisma/prisma.service";
import { SearchService } from "./search.service";

describe("SearchService pagination", () => {
  it("applies the page to each result type and returns exact totals", async () => {
    const prisma = {
      client: {
        transaction: {
          findMany: vi.fn().mockResolvedValue([
            {
              id: "transaction-1",
              amount: 25,
              date: new Date("2026-01-01T00:00:00.000Z"),
              notes: "coffee",
              type: "EXPENSE",
              category: null,
              account: null,
            },
          ]),
          count: vi.fn().mockResolvedValue(11),
        },
        account: {
          findMany: vi.fn().mockResolvedValue([{ id: "account-1", name: "Coffee account" }]),
          count: vi.fn().mockResolvedValue(4),
        },
        goal: {
          findMany: vi.fn().mockResolvedValue([{ id: "goal-1", name: "Coffee fund" }]),
          count: vi.fn().mockResolvedValue(2),
        },
      },
    };
    const service = new SearchService(prisma as unknown as PrismaService);

    const result = await service.search("user-1", "coffee", undefined, undefined, {
      page: 2,
      pageSize: 3,
    });

    expect(prisma.client.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 3, take: 3 }),
    );
    expect(prisma.client.account.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 3, take: 3 }),
    );
    expect(prisma.client.goal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 3, take: 3 }),
    );
    expect(result.totals).toEqual({ transactions: 11, accounts: 4, goals: 2 });
  });
});
