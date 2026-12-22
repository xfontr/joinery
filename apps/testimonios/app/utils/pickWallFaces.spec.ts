import { describe, expect, it } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { pickWallFaces } from "./pickWallFaces";

const PORTRAIT = { src: "/f.jpg", alt: "", width: 400, height: 500 };

const testimonio = (
    slug: string,
    { portrait = true, kind = "entrevista" } = {},
): TestimonioSummary => ({
    kind: kind as TestimonioSummary["kind"],
    slug,
    path: `/${kind}/${slug}/`,
    name: slug,
    volumes: [],
    ...(portrait ? { portrait: PORTRAIT } : {}),
});

const slugs = (list: TestimonioSummary[]) => list.map(({ slug }) => slug);

describe("pickWallFaces", () => {
    it("puts the chosen faces first, in the list's order, so the close-up shows whom the list names", () => {
        const all = [testimonio("a"), testimonio("b"), testimonio("c")];

        expect(slugs(pickWallFaces(all, ["/entrevista/c/", "/entrevista/a/"], 3))).toEqual([
            "c",
            "a",
            "b",
        ]);
    });

    it("takes a prologue as readily as an interview", () => {
        const all = [testimonio("a"), testimonio("p", { kind: "prologo" })];

        expect(slugs(pickWallFaces(all, ["/prologo/p/"], 1))).toEqual(["p"]);
    });

    it("matches a pasted path whose slug WordPress hands back percent-encoded", () => {
        const all = [testimonio("d%e2%80%99unio"), testimonio("b")];

        expect(slugs(pickWallFaces(all, ["/entrevista/d’unio/"], 1))).toEqual(["d%e2%80%99unio"]);
    });

    it("skips a chosen path the catalog no longer has, filling the wall from the rest", () => {
        const all = [testimonio("a"), testimonio("b")];

        expect(slugs(pickWallFaces(all, ["/entrevista/gone/", "/entrevista/b/"], 2))).toEqual([
            "b",
            "a",
        ]);
    });

    it("leaves out anyone with no portrait, even when chosen", () => {
        const all = [testimonio("a", { portrait: false }), testimonio("b")];

        expect(slugs(pickWallFaces(all, ["/entrevista/a/"], 2))).toEqual(["b"]);
    });

    it("never shows one face twice when the list names it twice", () => {
        const all = [testimonio("a"), testimonio("b")];

        expect(slugs(pickWallFaces(all, ["/entrevista/a/", "/entrevista/a/"], 3))).toEqual([
            "a",
            "b",
        ]);
    });
});
