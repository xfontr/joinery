import { describe, expect, it } from "vitest";
import { SCATTER_BANDS, scatterLayout } from "./scatterLayout";

const SIZES = [
    { width: 1200, height: 1600 },
    { width: 1600, height: 1200 },
    { width: 1200, height: 1500 },
    { width: 1400, height: 1400 },
];

// Thirteen is the live editorial's project count, enough for the late photos to spawn off the walls
const PHOTOS = Array.from({ length: 13 }, (_, order) => SIZES[order % SIZES.length]!);

const DESKTOP = SCATTER_BANDS.at(-1)!;

const BANDS = SCATTER_BANDS.map((band, order) => [order, band] as const);

describe("scatterLayout", () => {
    it("lays the same photos out identically on every run, so a rebuild never reshuffles a page", () => {
        expect(scatterLayout(PHOTOS, DESKTOP, 1)).toEqual(scatterLayout(PHOTOS, DESKTOP, 1));
    });

    it("draws a different layout from a different seed, so the seed is what places the photos", () => {
        expect(scatterLayout(PHOTOS, DESKTOP, 2).boxes).not.toEqual(
            scatterLayout(PHOTOS, DESKTOP, 1).boxes,
        );
    });

    it.each(BANDS)(
        "keeps every photo's own proportions in band %i, so none is stretched",
        (_, band) => {
            scatterLayout(PHOTOS, band, 1).boxes.forEach((box, order) => {
                expect(box.width / box.height).toBeCloseTo(
                    PHOTOS[order]!.width / PHOTOS[order]!.height,
                    2,
                );
            });
        },
    );

    it.each(BANDS)("keeps every photo inside the page's width in band %i", (_, band) => {
        for (const { left, width } of scatterLayout(PHOTOS, band, 1).boxes) {
            expect(left).toBeGreaterThanOrEqual(0);
            expect(left + width).toBeLessThanOrEqual(100);
        }
    });

    it.each(BANDS)(
        "reserves the height every photo reaches in band %i, so none overflows the page",
        (_, band) => {
            const { height, boxes } = scatterLayout(PHOTOS, band, 1);

            for (const box of boxes) {
                expect(box.top).toBeGreaterThanOrEqual(0);
                expect(box.top + box.height).toBeLessThanOrEqual(height);
            }
        },
    );

    it("sizes a photo at 1280 px as the old site did, 3 to 4 times 150 px shrunk to 70%", () => {
        for (const { width } of scatterLayout(PHOTOS, DESKTOP, 1).boxes) {
            const px = (width / 100) * DESKTOP.width;

            expect(px).toBeGreaterThanOrEqual(150 * 3 * 0.7 - 0.1);
            expect(px).toBeLessThanOrEqual(150 * 4 * 0.7 + 0.1);
        }
    });
});
