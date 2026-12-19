import { describe, expect, it } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { groupByVolume } from "./groupByVolume";

const prologue = (name: string, ...volumes: string[]): TestimonioSummary => ({
    kind: "prologo",
    slug: name,
    path: `/prologo/${name}/`,
    name,
    volumes: volumes.map((volume) => ({ slug: volume, name: volume })),
});

const headings = (groups: [string, unknown][]) => groups.map(([heading]) => heading);

describe("groupByVolume", () => {
    it("orders volumes by their number, so the 6th volume comes before the 14th", () => {
        const groups = groupByVolume(
            [prologue("Ana", "PC, 14è VOLUM"), prologue("Berta", "PC, 6è VOLUM")],
            "Otros",
        );

        expect(headings(groups)).toEqual(["PC, 6è VOLUM", "PC, 14è VOLUM"]);
    });

    it("files a prologue with no volume under the fallback heading, after every volume", () => {
        const groups = groupByVolume([prologue("Ana"), prologue("Berta", "Zeta")], "Otros");

        expect(headings(groups)).toEqual(["Zeta", "Otros"]);
    });

    it("lists a prologue once, under its first volume, linked to its page", () => {
        const groups = groupByVolume([prologue("Ana", "Uno", "Dos")], "Otros");

        expect(groups).toEqual([["Uno", [{ name: "Ana", role: undefined, to: "/prologo/Ana/" }]]]);
    });
});
