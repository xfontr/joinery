import { fakeAsset, fakeEntry } from "@joinery/content/testing";
import { describe, expect, it } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { toBookTitle, toLibro, toVolumeLibro } from "./libro";

const COVER = "https://www.testimoniosparalahistoria.com/wp-content/uploads/2019/11/05-Crisi.png";

// The shape of a live volume page: a lazy-loaded cover, the copy, a heading and the posts widget
const VOLUME_PAGE = `<div data-elementor-type="wp-page" class="elementor">
<div class="elementor-element elementor-widget elementor-widget-image"><div class="elementor-widget-container">
<img src="data:image/gif;base64,R0lGODdhAQABAPAAAMPDwwAAACwAAAAAAQAB" data-src="${COVER}" alt="" width="300" height="300"></div></div>
<div class="elementor-element elementor-widget elementor-widget-text-editor"><div class="elementor-widget-container">
<p style="text-align: justify;">Una obra <strong>necessària</strong>.</p></div></div>
<div class="elementor-element elementor-widget elementor-widget-heading"><h2>Personatges que han fet possible Crisi</h2></div>
<div class="elementor-element elementor-widget elementor-widget-posts"><a href="/entrevista/x/">Leer »</a></div>
</div>`;

const PROTAGONIST: TestimonioSummary = {
    kind: "entrevista",
    slug: "antoni-daura-i-jorba",
    path: "/entrevista/antoni-daura-i-jorba/",
    name: "Antoni Daura i Jorba",
    volumes: [],
};

describe("toBookTitle", () => {
    it.each([
        [
            "TH, VOL. 3. El Estado de Derecho después de 1978",
            "TH",
            "3",
            "El Estado de Derecho después de 1978",
        ],
        ["PC, VOL. 8. Industrials de Catalunya", "PC", "8", "Industrials de Catalunya"],
        ["TH, VOL. 4-5. El crac del 2008.", "TH", "4-5", "El crac del 2008."],
    ])("splits the series and number off %s", (raw, series, number, title) => {
        expect(toBookTitle(raw)).toEqual({ series, number, title });
    });

    it("keeps a title with no series whole", () => {
        expect(toBookTitle("La web de Dios")).toEqual({ title: "La web de Dios" });
    });
});

describe("toLibro", () => {
    it("drops the WordPress shortcodes that would print as text off WordPress", () => {
        const libro = toLibro(
            fakeEntry({
                slug: "la-web-de-dios",
                title: "La web de Dios",
                body: { format: "html", value: '<p>Una novela.</p>[maxbutton id="3"]' },
            }),
        );

        expect(libro).toMatchObject({ path: "/obra/la-web-de-dios/", html: "<p>Una novela.</p>" });
    });

    it("sanitises the body, since the obra's HTML reaches the page as v-html", () => {
        const libro = toLibro(
            fakeEntry({
                body: { format: "html", value: '<p style="color:red">Uno</p><script>x()</script>' },
            }),
        );

        expect(libro.html).toBe("<p>Uno</p>");
    });

    it("measures the text a reader sees, not its markup, so the fold doesn't hide a short one", () => {
        const libro = toLibro(
            fakeEntry({
                body: {
                    format: "html",
                    value: '<p><a href="https://example.com/a/long/address">Uno</a> <b>dos</b></p>',
                },
            }),
        );

        expect(libro.textLength).toBe("Uno dos".length);
    });
});

describe("toVolumeLibro", () => {
    const page = (value: string, image?: ReturnType<typeof fakeAsset>) =>
        fakeEntry({
            slug: "crisi-i-perspectiva",
            title: "TH, VOL. 6. Crisi i Perspectiva",
            body: { format: "html", value },
            image,
        });

    it("keeps the page's copy and leaves out the old listing its protagonists replace", () => {
        const libro = toVolumeLibro(page(VOLUME_PAGE), [PROTAGONIST]);

        expect(libro.html).toBe(
            "<div><div>\n<p>Una obra <strong>necessària</strong>.</p></div></div>",
        );
        expect(libro.protagonists).toEqual([PROTAGONIST]);
    });

    it("reads the cover from behind LiteSpeed's lazy-loading placeholder", () => {
        expect(toVolumeLibro(page(VOLUME_PAGE), []).cover).toEqual({
            src: COVER,
            alt: "Crisi i Perspectiva",
            width: 300,
            height: 300,
        });
    });

    it("leaves out a cover with no stored size rather than shift the page", () => {
        const unsized = VOLUME_PAGE.replace(' width="300" height="300"', "");

        expect(toVolumeLibro(page(unsized), []).cover).toBeUndefined();
    });

    it("prefers the page's featured image to the first image in its body", () => {
        const image = fakeAsset({ url: "https://wp.test/cover.jpg", width: 300, height: 400 });

        expect(toVolumeLibro(page(VOLUME_PAGE, image), []).cover?.src).toBe(
            "https://wp.test/cover.jpg",
        );
    });

    it("renders a page that isn't Elementor's whole", () => {
        expect(toVolumeLibro(page("<p>Texto</p>"), []).html).toBe("<p>Texto</p>");
    });

    it("files a volume titled without its series under the Testimonios collection", () => {
        const libro = toVolumeLibro(
            fakeEntry({ title: "Biografías relevantes de nuestros empresarios Tomo 1" }),
            [],
        );

        expect([libro.series, libro.number]).toEqual(["TH", undefined]);
    });
});
