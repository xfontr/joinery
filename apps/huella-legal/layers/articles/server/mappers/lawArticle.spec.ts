import { describe, expect, it } from "vitest";
import { toLawArticle } from "./lawArticle";

const version = (since: string, text: string) =>
    `<version id_norma="BOE-A-1" fecha_publicacion="${since}" fecha_vigencia="${since}">
        <p class="articulo">Artículo 49.</p>
        <p class="parrafo">${text}</p>
        <blockquote><p class="nota_pie">Se modifica por la Ley 1/2024.</p></blockquote>
    </version>`;

const xml = (...versions: string[]) =>
    `<?xml version="1.0" encoding="utf-8"?><response><data><bloque id="a49" tipo="precepto">${versions.join("")}</bloque></data></response>`;

describe("toLawArticle", () => {
    it("reads the wording in force, not the first one or one that hasn't started", () => {
        const source = xml(
            version("19781229", "Texto original."),
            version("20240217", "Texto vigente."),
            version("20300101", "Texto futuro."),
        );

        expect(toLawArticle(source, "2026-12-17")).toEqual({
            title: "Artículo 49",
            paragraphs: ["Texto vigente."],
            inForceSince: "2024-02-17T12:00:00Z",
        });
    });

    it("has no article when BOE sends no wording in force", () => {
        expect(toLawArticle(xml(), "2026-12-17")).toBeUndefined();
    });
});
