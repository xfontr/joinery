import type { Term } from "@joinery/content";
import { fakeAsset, fakeEntry, fakeTerm, type WordpressContent } from "@joinery/content/testing";

export const PDF_URL = "http://localhost/wordpress/wp-content/uploads/2020/12/10.pdf";

const VOLUME: Term = fakeTerm({
    resource: "volumen",
    slug: "crisi-i-perspectiva",
    name: "TH, 6è VOLUM. Crisi i Perspectiva",
});

const INTERVIEW = fakeEntry({
    slug: "antoni-daura-i-jorba",
    title: "ANTONI DAURA I JORBA",
    body: {
        format: "html",
        value: "<p><em>Text del 08-01-14</em></p><h1>Llibreteria al cor de Manresa</h1><p>Llibres Parcir és una llibreria creada l’any 1973.</p>",
    },
    image: fakeAsset({ alt: "", width: 2040, height: 3072 }),
    terms: [VOLUME],
    authors: [],
});

const PDF_INTERVIEW = fakeEntry({
    slug: "sr-felipe-merino-inaraja",
    title: "Sr. Felipe Merino Inaraja",
    body: {
        format: "html",
        value: `<a href="${PDF_URL}" class="pdfemb-viewer">Felipe Merino Inaraja</a>`,
    },
    terms: [VOLUME],
    authors: [],
});

// A live volume page's shape: the copy widget, then the old listing the app replaces
const VOLUME_PAGE = fakeEntry({
    slug: "crisi-i-perspectiva",
    title: "TH, VOL. 6. Crisi i Perspectiva",
    image: fakeAsset({ alt: "" }),
    body: {
        format: "html",
        value: `<div data-elementor-type="wp-page" class="elementor">
<div class="elementor-widget elementor-widget-text-editor"><p>Una obra no només útil, sinó necessària.</p></div>
<div class="elementor-widget elementor-widget-posts"><a href="/entrevista/antoni-daura-i-jorba/">Llistat antic</a></div>
</div>`,
    },
    terms: [],
    authors: [],
});

export const CONTENT: WordpressContent = {
    entrevista: [INTERVIEW, PDF_INTERVIEW],
    prologo: [
        fakeEntry({
            slug: "antoni-canete-prologo",
            title: "Antoni Cañete",
            terms: [VOLUME],
            authors: [],
        }),
    ],
    obra: [
        fakeEntry({
            slug: "la-web-de-dios",
            title: "La web de Dios",
            body: { format: "html", value: '<p>Una novela de Àngel Font.</p>[maxbutton id="3"]' },
            terms: [],
            authors: [],
        }),
    ],
    agradecimiento: [
        fakeEntry({
            slug: "mariano-rajoy-brey",
            title: "Mariano Rajoy Brey. Presidente del Gobierno",
            body: { format: "html", value: "<p>» Con mi felicitación más sincera.»</p>" },
            publishedAt: "2013-03-04T10:00:00Z",
            terms: [],
            authors: [],
        }),
    ],
    pages: [
        fakeEntry({
            slug: "aviso-legal",
            title: "Aviso legal",
            body: {
                format: "html",
                value: "<h2>Datos identificativos</h2><p>Testimonios para la Historia, S.L.</p>",
            },
            terms: [],
            authors: [],
        }),
        VOLUME_PAGE,
    ],
    volumen: [VOLUME],
};
