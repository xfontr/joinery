import { describe, expect, it } from "vitest";
import { frameDepth } from "./frameDepth";
import { FILMSTRIP_OVERSCAN } from "./photoSizes";

const SCREEN = 1000;
const FRAME = 400;

describe("frameDepth", () => {
    it("shows a frame wholly on screen at its own size, unpanned", () => {
        expect(frameDepth(300, FRAME, SCREEN)).toEqual({ scale: 1, xPercent: 0 });
    });

    it("pans a frame leaving to the left the opposite way to one entering from the right", () => {
        const leaving = frameDepth(-200, FRAME, SCREEN);
        const entering = frameDepth(SCREEN - 200, FRAME, SCREEN);

        expect(leaving.xPercent).toBeGreaterThan(0);
        expect(entering.xPercent).toBeLessThan(0);
        expect(leaving.scale).toBe(entering.scale);
    });

    it("zooms further the more of the frame hangs off the screen", () => {
        const quarter = frameDepth(-100, FRAME, SCREEN);
        const half = frameDepth(-200, FRAME, SCREEN);

        expect(half.scale).toBeGreaterThan(quarter.scale);
        expect(Math.abs(half.xPercent)).toBeGreaterThan(Math.abs(quarter.xPercent));
    });

    // The photo is only cut to the overscan, so zooming past it would show the frame's edge
    it("never zooms past the overscan, however far off the screen the frame is", () => {
        expect(frameDepth(-5 * FRAME, FRAME, SCREEN).scale).toBe(FILMSTRIP_OVERSCAN);
        expect(frameDepth(5 * SCREEN, FRAME, SCREEN).scale).toBe(FILMSTRIP_OVERSCAN);
    });
});
