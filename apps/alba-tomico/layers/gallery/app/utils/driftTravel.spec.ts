import { describe, expect, it } from "vitest";
import { driftTravel } from "./driftTravel";

describe("driftTravel", () => {
    it("rises the biggest photo furthest and sinks the smallest against the scroll", () => {
        const [small, , big] = driftTravel([100, 400, 900]);

        expect(big).toBeGreaterThan(0);
        expect(small).toBeLessThan(0);
        expect(big).toBeGreaterThan(Math.abs(small!));
    });

    it("keeps two photos of one size from moving in lockstep", () => {
        const [first, second] = driftTravel([400, 400, 100, 900]);

        expect(first).not.toBe(second);
    });

    it("keeps every photo within a pass's reach, however many there are", () => {
        const travel = driftTravel(Array.from({ length: 40 }, (_, order) => (order + 1) * 100));

        expect(Math.max(...travel)).toBeLessThanOrEqual(140);
        expect(Math.min(...travel)).toBeGreaterThanOrEqual(-140 * 0.35);
    });
});
