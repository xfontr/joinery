import type { Entry } from "@joinery/content";
import { VOLUME_FIELDS } from "#layers/catalog/shared/constants";
import type { BookSeries } from "#layers/catalog/shared/types/BookSeries";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import {
    type HastNode,
    parseHtml,
    stringifyHtml,
    toSafeHtml,
} from "#layers/catalog/server/utils/safeHtml";
import { toPicture } from "./picture";

// WordPress titles a volume `TH, VOL. 3. El Estado de Derecho…`, `PC, VOL. 8. …` or `TH, VOL. 4-5. …`
const SERIES_TITLE = /^(TH|PC), ?VOL\. ?(\d+(?:-\d+)?)\.? (\S.*)$/i;

// `[maxbutton id="3"]` and the like, which only render inside WordPress
const SHORTCODE = /\[\/?[a-z][\w-]*(?:\s[^\]]*)?\]/gi;

interface BookTitle {
    title: string;
    series?: BookSeries;
    number?: string;
}

export const toBookTitle = (raw: string): BookTitle => {
    const [, series, number, title] = SERIES_TITLE.exec(raw.trim()) ?? [];

    return series && number && title
        ? { title, series: series.toUpperCase() as BookSeries, number }
        : { title: raw.trim() };
};

const classes = (node: HastNode): string[] => {
    const className = node.properties?.className;

    return Array.isArray(className) ? className.map(String) : [];
};

const findAll = (node: HastNode, match: (node: HastNode) => boolean): HastNode[] =>
    match(node) ? [node] : (node.children ?? []).flatMap((child) => findAll(child, match));

const isWidget = (name: string) => (node: HastNode) =>
    classes(node).includes(`elementor-widget-${name}`);

// An image with no stored size can't reserve its box, so it is left out as `toPicture` does
const toBodyPicture = (img: HastNode, alt: string): Picture | undefined => {
    const { src, dataSrc, width, height } = img.properties ?? {};
    // LiteSpeed swaps the real source into `data-src` and leaves a GIF placeholder in `src`
    const url = [src, dataSrc].find(
        (value): value is string => typeof value === "string" && /^https?:/.test(value),
    );

    return url && Number(width) && Number(height)
        ? { src: url, alt, width: Number(width), height: Number(height) }
        : undefined;
};

/**
 * A volume page is Elementor's: its copy is the text-editor widgets, its cover the first image
 * widget, and the posts widget under them is what the page's protagonists replace.
 */
const readVolumePage = (html: string, title: string): { html: string; cover?: Picture } => {
    const tree = parseHtml(html);
    const texts = findAll(tree, isWidget("text-editor"));

    if (!texts.length) return { html: toSafeHtml(html) };

    const [img] = findAll(tree, isWidget("image")).flatMap((widget) =>
        findAll(widget, (node) => node.tagName === "img"),
    );
    return {
        html: toSafeHtml(stringifyHtml(texts)),
        cover: img && toBodyPicture(img, title),
    };
};

/** One of the other titles, an `obra` entry. */
export const toLibro = (entry: Entry): Libro => {
    const title = toBookTitle(entry.title);

    return {
        slug: entry.slug,
        path: `/obra/${entry.slug}/`,
        ...title,
        cover: toPicture(entry.image, title.title),
        html: toSafeHtml(entry.body.value.replace(SHORTCODE, "")),
        protagonists: [],
        seo: entry.seo,
    };
};

/** A volume of the collection, a WordPress page with the interviews its terms name. */
export const toVolumeLibro = (page: Entry, protagonists: TestimonioSummary[]): Libro => {
    // A volume titled without its series is one of the Testimonios tomes, as the lab shelves them
    const title = { series: "TH" as const, ...toBookTitle(page.title) };
    const { html, cover } = readVolumePage(page.body.value, title.title);

    return {
        slug: page.slug,
        path: `/${page.slug}/`,
        ...title,
        field: VOLUME_FIELDS[page.slug],
        cover: toPicture(page.image, title.title) ?? cover,
        html,
        protagonists,
        seo: page.seo,
    };
};
