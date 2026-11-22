import { describe, expect, it } from "vitest";
import { passwordStrength } from "./password-strength";

describe("passwordStrength", () => {
  it.each([
    ["", 0, ""],
    ["abc", 0, "Too short"],
    ["abcdef", 1, "Weak"],
    ["abcdefgh", 1, "Weak"],
    ["Abcdefgh", 2, "Fair"],
    ["Abcdefgh1!", 3, "Good"],
    ["Abcdefghijk1!", 4, "Strong"],
  ])("rates %j as %i (%s)", (password, score, label) => {
    expect(passwordStrength(password)).toEqual({ score, label });
  });
});
