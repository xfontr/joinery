import { describe, expect, it } from "vitest";
import { frameStep } from "./frameStep";

// Left edges relative to the screen's, with the second frame resting there half a pixel off
const EDGES = [-1800, 0.5, 900, 2100];

describe("frameStep", () => {
    it("steps to the next frame, not the one already in place", () => {
        expect(frameStep(EDGES, 1)).toBe(900);
    });

    it("steps back to the previous frame, not the one already in place", () => {
        expect(frameStep(EDGES, -1)).toBe(-1800);
    });

    it("stays put past the last frame and before the first", () => {
        expect(frameStep([-900, 0], 1)).toBeUndefined();
        expect(frameStep([0, 900], -1)).toBeUndefined();
    });
});
