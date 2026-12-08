import { describe, expect, it } from "vitest";
import { matchesTransaction } from "./transactions.duplicate.helper";

const existing = {
  amount: -1200,
  date: "2026-12-01T00:00:00.000Z",
  accountId: "account-1",
  notes: "Swiggy",
};

describe("matchesTransaction", () => {
  it("matches date, absolute amount, account, and normalized notes", () => {
    expect(
      matchesTransaction(existing, {
        amount: 1200,
        date: "2026-12-01",
        accountId: "account-1",
        notes: " swiggy ",
      }),
    ).toBe(true);
  });

  it("does not treat a different account, note, or date as a duplicate", () => {
    expect(matchesTransaction(existing, { ...existing, accountId: "account-2" })).toBe(false);
    expect(matchesTransaction(existing, { ...existing, notes: "Restaurant" })).toBe(false);
    expect(matchesTransaction(existing, { ...existing, date: "2026-12-02" })).toBe(false);
  });

  it("uses the account as a matching constraint only when it was resolved", () => {
    expect(matchesTransaction(existing, { ...existing, accountId: undefined })).toBe(true);
  });
});
