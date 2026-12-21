import { describe, expect, it } from "vitest";
import {
  MAX_ITEM_LENGTH,
  isUuid,
  sortItems,
  validateItemText,
  type Item,
} from "@/lib/items";

const item = (id: string, done: boolean, created_at: string): Item => ({
  id,
  text: id,
  done,
  created_at,
});

describe("validateItemText", () => {
  it("requires text", () => {
    expect(validateItemText("")).toBe("Write something first.");
  });

  it("allows up to the maximum length", () => {
    expect(validateItemText("a")).toBeNull();
    expect(validateItemText("a".repeat(MAX_ITEM_LENGTH))).toBeNull();
    expect(validateItemText("a".repeat(MAX_ITEM_LENGTH + 1))).toBe(
      "Item is too long (max 500).",
    );
  });
});

describe("sortItems", () => {
  it("puts open items first, each group oldest first", () => {
    const items = [
      item("done-new", true, "2026-01-04T00:00:00Z"),
      item("open-new", false, "2026-01-03T00:00:00Z"),
      item("done-old", true, "2026-01-01T00:00:00Z"),
      item("open-old", false, "2026-01-02T00:00:00Z"),
    ];
    expect(sortItems(items).map((i) => i.id)).toEqual([
      "open-old",
      "open-new",
      "done-old",
      "done-new",
    ]);
  });

  it("breaks timestamp ties by id and does not mutate its input", () => {
    const items = [
      item("b", false, "2026-01-01T00:00:00Z"),
      item("a", false, "2026-01-01T00:00:00Z"),
    ];
    expect(sortItems(items).map((i) => i.id)).toEqual(["a", "b"]);
    expect(items.map((i) => i.id)).toEqual(["b", "a"]);
  });
});

describe("isUuid", () => {
  it("accepts UUIDs and rejects anything else", () => {
    expect(isUuid("3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid("3f2b8c1e-9d4a-4c6b-8e2f-1a2b3c4d5e6f' or 1=1")).toBe(false);
  });
});
