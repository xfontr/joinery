import { describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import { filmstripSizes } from "./photoSizes";

const photo = (width: number, height: number) =>
    ({ src: "/frame.jpg", alt: "", width, height, featured: false }) satisfies Photo;

const LANDSCAPE = photo(1500, 1000);
const PORTRAIT = photo(1000, 1500);

// Each entry's share of the screen width, by screen key
const shares = (sizes: string) =>
    Object.fromEntries(
        sizes.split(" ").map((entry) => {
            const [screen, size] = entry.split(":");

            return [screen, Number.parseInt(size!)];
        }),
    );

describe("filmstripSizes", () => {
    // A phone stacks the frames screen-wide; a filmstrip share fetched a landscape ~4x too wide
    it("asks for the screen's width in the phone's stack", () => {
        const { xs, phone } = shares(filmstripSizes(LANDSCAPE));

        expect([xs, phone]).toEqual([100, 100]);
    });

    // A screen-tall landscape frame on a narrow screen runs past it; 100vw cut it blurry
    it("asks for wider than the screen for a landscape frame from the wide breakpoint", () => {
        expect(shares(filmstripSizes(LANDSCAPE)).wide).toBeGreaterThan(200);
    });

    // A screen-tall portrait frame on a desktop is a fraction of it; 100vw fetched ~3x the pixels
    it("asks for well under the screen for a portrait frame on a desktop", () => {
        expect(shares(filmstripSizes(PORTRAIT)).desktop).toBeLessThan(60);
    });

    it("scales with the photo's aspect at every filmstrip screen", () => {
        const wide = shares(filmstripSizes(LANDSCAPE));
        const tall = shares(filmstripSizes(PORTRAIT));

        for (const screen of ["wide", "tablet", "laptop", "desktop"]) {
            expect(wide[screen]).toBeGreaterThan(tall[screen]!);
        }
    });
});
