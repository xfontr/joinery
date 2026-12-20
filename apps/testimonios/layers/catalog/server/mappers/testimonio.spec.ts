import { fakeAsset, fakeEntry, fakeTerm } from "@joinery/content/testing";
import type { TermResource } from "@joinery/content";
import { describe, expect, it } from "vitest";
import { toTestimonio, toTestimonioBody, toWrittenOn } from "./testimonio";

const PDF = "https://www.testimoniosparalahistoria.com/wp-content/uploads/2020/12/10.pdf";

describe("toTestimonioBody", () => {
    it.each([
        `\n<a href="${PDF}" class="pdfemb-viewer" data-width="max">Felipe Merino Inaraja</a>`,
        `<p><a href="${PDF}">Felipe Merino Inaraja</a></p>`,
    ])("reads a body that is only its PDF's link as the PDF variant: %s", (html) => {
        expect(toTestimonioBody(html)).toEqual({ format: "pdf", url: PDF });
    });

    it("keeps a text that links a PDF among its paragraphs as text", () => {
        const html = `<p>Lea la entrevista entera <a href="${PDF}">aquí</a>.</p><p>Más texto.</p>`;

        expect(toTestimonioBody(html)).toEqual({ format: "html", html });
    });

    it("demotes every heading a level, so the protagonist's name stays the page's only <h1>", () => {
        expect(toTestimonioBody("<h1>Llibreteria</h1><h2>Inicis</h2>")).toEqual({
            format: "html",
            html: "<h2>Llibreteria</h2><h3>Inicis</h3>",
        });
    });

    it("strips inline styles and scripts, so the body is safe to render as HTML", () => {
        const html = `<p style="text-align: justify;" onclick="x()">Texto</p><script>alert(1)</script>`;

        expect(toTestimonioBody(html)).toEqual({ format: "html", html: "<p>Texto</p>" });
    });

    it("keeps a lone link to a PDF off the WordPress uploads as text, since there is no file to offer", () => {
        const html = `<a href="https://elsewhere.test/entrevista.pdf">Entrevista</a>`;

        expect(toTestimonioBody(html).format).toBe("html");
    });

    it("keeps a lone link with a script URL as text, so it never becomes the PDF button's href", () => {
        const html = `<a href="javascript:alert(1)//wp-content/uploads/x.pdf">PDF</a>`;

        expect(toTestimonioBody(html)).toEqual({ format: "html", html: "<a>PDF</a>" });
    });
});

describe("toWrittenOn", () => {
    it.each([
        ["<p><em>Text del 08-01-14  </em></p>", "2014-01-08"],
        ["<p>Texto del 3/11/2016</p>", "2016-11-03"],
    ])("reads the date %o opens with", (html, date) => {
        expect(toWrittenOn(html)).toBe(date);
    });

    it.each(["<p>Sin fecha</p>", "<p>Texto del 31/02/2016</p>", "<p>Texto del 08/13/14</p>"])(
        "gives no date for %o rather than inventing one",
        (html) => {
            expect(toWrittenOn(html)).toBeUndefined();
        },
    );
});

describe("toTestimonio", () => {
    const VOLUME = fakeTerm({ resource: "volumen" as TermResource, slug: "crisi-i-perspectiva" });

    it("addresses each kind at its old permalink, so no URL changes in the move", () => {
        const entry = fakeEntry({ slug: "antoni-daura-i-jorba" });

        expect(toTestimonio(entry, "entrevista").path).toBe("/entrevista/antoni-daura-i-jorba/");
        expect(toTestimonio(entry, "prologo").path).toBe("/prologo/antoni-daura-i-jorba/");
    });

    it("lists only the volumes among an entry's terms", () => {
        const entry = fakeEntry({ terms: [VOLUME, fakeTerm({ resource: "categories" })] });

        expect(toTestimonio(entry, "entrevista").volumes).toEqual([
            { slug: VOLUME.slug, name: VOLUME.name, path: "/crisi-i-perspectiva/" },
        ]);
    });

    it("describes a portrait WordPress left without alt text by the protagonist's name", () => {
        const entry = fakeEntry({ title: "Sr. Felipe Merino", image: fakeAsset({ alt: "" }) });

        expect(toTestimonio(entry, "entrevista").portrait?.alt).toBe("Felipe Merino");
    });

    it("drops a portrait WordPress stored no size for, since it couldn't reserve its box", () => {
        const entry = fakeEntry({ image: fakeAsset({ width: undefined, height: undefined }) });

        expect(toTestimonio(entry, "entrevista").portrait).toBeUndefined();
    });

    it("carries WordPress's publication date, which the structured data dates the text by", () => {
        const entry = fakeEntry({ publishedAt: "2014-01-08T10:00:00Z" });

        expect(toTestimonio(entry, "entrevista").publishedAt).toBe("2014-01-08T10:00:00Z");
    });
});
