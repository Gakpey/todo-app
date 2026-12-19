import { describe, expect, it } from "vitest";
import { normalizeEmail, validateCredentials } from "@/lib/validation";

describe("validateCredentials", () => {
  it.each([
    ["", ""],
    ["", "secret1"],
    ["a@example.com", ""],
    ["   ", "secret1"],
  ])("requires both fields (%j, %j)", (email, password) => {
    expect(validateCredentials(email, password)).toBe(
      "Email and password are required.",
    );
  });

  it("rejects an email without @", () => {
    expect(validateCredentials("example.com", "secret1")).toBe(
      "Enter a valid email address.",
    );
  });

  it("requires at least 6 password characters", () => {
    expect(validateCredentials("a@example.com", "12345")).toBe(
      "Password must be at least 6 characters.",
    );
    expect(validateCredentials("a@example.com", "123456")).toBeNull();
  });

  it("accepts an email with surrounding spaces", () => {
    expect(validateCredentials("  a@example.com ", "secret1")).toBeNull();
  });
});

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Ada@Example.COM ")).toBe("ada@example.com");
  });
});
