import type { Entry } from "@joinery/content";
import rehypeParse from "rehype-parse";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import type { TestimonioBody } from "#layers/catalog/shared/types/TestimonioBody";
import type { TestimonioKind } from "#layers/catalog/shared/types/TestimonioKind";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { toPicture } from "./picture";
import { toProtagonist } from "./protagonist";
import { toVolumes } from "./volumen";

// The PDF Embedder plugin renders such a body as one link, sometimes wrapped in a paragraph
const PDF_ONLY =
    /^\s*(?:<p>\s*)?<a\s(?:[^>]*\s)?href="([^"]*\/wp-content\/uploads\/[^"]*\.pdf)"[^>]*>[^<]*<\/a>\s*(?:<\/p>\s*)?$/i;

const WRITTEN_ON = /\bTexto? del?\s+(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/i;

interface HastNode {
    type: string;
    tagName?: string;
    children?: HastNode[];
}

// The page's title is the only <h1>, and 0051 found one used as a subheading in 9% of the bodies
const demoteHeadings = (node: HastNode): void => {
    const level = /^h([1-5])$/.exec(node.tagName ?? "")?.[1];

    if (level) node.tagName = `h${Number(level) + 1}`;

    node.children?.forEach(demoteHeadings);
};

const sanitiser = unified()
    .use(rehypeParse, { fragment: true })
    .use(rehypeSanitize)
    .use(() => demoteHeadings)
    .use(rehypeStringify);

/** The body as markup safe for `v-html`: GitHub's schema, which also drops every inline `style`. */
export const toSafeHtml = (html: string): string => String(sanitiser.processSync(html));

export const toTestimonioBody = (html: string): TestimonioBody => {
    const pdf = PDF_ONLY.exec(html)?.[1];

    return pdf ? { format: "pdf", url: pdf } : { format: "html", html: toSafeHtml(html) };
};

// A two-digit year is read as 20yy: every text sampled in 0051's audit is from after 2000
export const toWrittenOn = (html: string): string | undefined => {
    const [, day = "", month = "", year = ""] = WRITTEN_ON.exec(html) ?? [];
    const date = new Date(Date.UTC(Number(year.padStart(4, "20")), Number(month) - 1, Number(day)));

    if (Number.isNaN(date.getTime()) || date.getUTCDate() !== Number(day)) return undefined;

    return date.toISOString().slice(0, 10);
};

export const toTestimonioSummary = (entry: Entry, kind: TestimonioKind): TestimonioSummary => {
    const protagonist = toProtagonist(entry.title);

    return {
        kind,
        slug: entry.slug,
        path: `/${kind}/${entry.slug}/`,
        ...protagonist,
        volumes: toVolumes(entry.terms),
        portrait: toPicture(entry.image, protagonist.name),
    };
};

export const toTestimonio = (entry: Entry, kind: TestimonioKind): Testimonio => ({
    ...toTestimonioSummary(entry, kind),
    body: toTestimonioBody(entry.body.value),
    writtenOn: toWrittenOn(entry.body.value),
    seo: entry.seo,
});
