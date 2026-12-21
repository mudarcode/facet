import { describe, expect, it } from "vitest";
import { rubberBand } from "./split-handle";

describe("rubberBand", () => {
  it("tracks the pointer exactly inside the limits", () => {
    expect(rubberBand(120)).toBe(120);
    expect(rubberBand(333)).toBe(333);
    expect(rubberBand(600)).toBe(600);
  });

  it("resists more the further it is pulled past a limit", () => {
    const first = rubberBand(650) - 600;
    const second = rubberBand(700) - rubberBand(650);
    expect(first).toBeGreaterThan(0);
    expect(first).toBeLessThan(50);
    expect(second).toBeLessThan(first);
    expect(rubberBand(10_000)).toBeLessThan(664);
    expect(rubberBand(-10_000)).toBeGreaterThan(56);
  });
});
