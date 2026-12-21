import { describe, expect, it } from "vitest";
import { MAX_LIST_NAME_LENGTH, validateListName } from "@/lib/lists";

describe("validateListName", () => {
  it("requires a name", () => {
    expect(validateListName("")).toBe("Give the list a name.");
  });

  it("allows one character up to the maximum length", () => {
    expect(validateListName("a")).toBeNull();
    expect(validateListName("a".repeat(MAX_LIST_NAME_LENGTH))).toBeNull();
  });

  it("rejects names over the maximum length", () => {
    expect(validateListName("a".repeat(MAX_LIST_NAME_LENGTH + 1))).toBe(
      "Name is too long (max 100).",
    );
  });
});
