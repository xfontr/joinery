import { describe, expect, it } from "vitest";
import { SCATTER_BANDS, scatterLayout } from "./scatterLayout";

const PHOTOS = [
    { width: 1200, height: 1600 },
    { width: 1600, height: 1200 },
    { width: 1200, height: 1500 },
    { width: 1400, height: 1400 },
    { width: 1200, height: 1600 },
    { width: 1600, height: 1200 },
];

const DESKTOP = SCATTER_BANDS.at(-1)!;

describe("scatterLayout", () => {
    // The server renders the layout and the client recomputes it while hydrating
    it("lays the same photos out identically on every run, so hydration never mismatches", () => {
        expect(scatterLayout(PHOTOS, DESKTOP, 1)).toEqual(scatterLayout(PHOTOS, DESKTOP, 1));
    });

    it("draws a different layout from a different seed, so the seed is what places the photos", () => {
        expect(scatterLayout(PHOTOS, DESKTOP, 2).boxes).not.toEqual(
            scatterLayout(PHOTOS, DESKTOP, 1).boxes,
        );
    });

    it.each(SCATTER_BANDS.map((band, order) => [order, band] as const))(
        "keeps every photo's own proportions in band %i, so none is stretched",
        (_, band) => {
            const { aspectRatio, boxes } = scatterLayout(PHOTOS, band, 1);

            boxes.forEach((box, order) => {
                const shape = (box.width * aspectRatio) / box.height;

                expect(shape).toBeCloseTo(PHOTOS[order]!.width / PHOTOS[order]!.height, 2);
            });
        },
    );

    it("keeps every photo inside the width of the page, so none scrolls sideways", () => {
        for (const { left, width } of scatterLayout(PHOTOS, DESKTOP, 1).boxes) {
            expect(left).toBeGreaterThanOrEqual(0);
            expect(left + width).toBeLessThanOrEqual(100);
        }
    });
});
