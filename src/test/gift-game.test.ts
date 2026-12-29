import { describe, expect, it } from "vitest";
import { collectHeart, escapeDuration, hasWon, yesScale } from "@/lib/gift-game";

describe("Gift rules", () => {
  it("wins at 6 collected hearts, not 5", () => {
    expect(hasWon(5)).toBe(false);
    expect(hasWon(collectHeart(5))).toBe(true);
    expect(collectHeart(6)).toBe(6);
  });
  it("grows Yes after each early escape", () => {
    expect(yesScale(1)).toBeGreaterThan(yesScale(0));
    expect(yesScale(2)).toBeGreaterThan(yesScale(1));
  });
  it("takes exactly 3 seconds to run to the side", () => {
    expect(escapeDuration()).toBe(3);
  });
});
