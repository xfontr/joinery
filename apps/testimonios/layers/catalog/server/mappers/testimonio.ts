import type { Entry } from "@joinery/content";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import type { TestimonioBody } from "#layers/catalog/shared/types/TestimonioBody";
import type { TestimonioKind } from "#layers/catalog/shared/types/TestimonioKind";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import { toSafeHtml } from "#layers/catalog/server/utils/safeHtml";
import { toPicture } from "./picture";
import { toProtagonist } from "./protagonist";
import { toVolumes } from "./volumen";

// The PDF Embedder plugin renders such a body as one link, sometimes wrapped in a paragraph
const PDF_ONLY =
    /^\s*(?:<p>\s*)?<a\s(?:[^>]*\s)?href="([^"]*\/wp-content\/uploads\/[^"]*\.pdf)"[^>]*>[^<]*<\/a>\s*(?:<\/p>\s*)?$/i;

// The button renders the URL as its `href`, so a `javascript:` one would run on click
const WEB_URL = /^https?:\/\//i;

const WRITTEN_ON = /\bTexto? del?\s+(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/i;

export const toTestimonioBody = (html: string): TestimonioBody => {
    const pdf = PDF_ONLY.exec(html)?.[1];

    return pdf && WEB_URL.test(pdf)
        ? { format: "pdf", url: pdf }
        : { format: "html", html: toSafeHtml(html) };
};

// A two-digit year is read as 20yy: every text sampled in 0051's audit is from after 2000
export const toWrittenOn = (html: string): string | undefined => {
    const [, day = "", month = "", year = ""] = WRITTEN_ON.exec(html) ?? [];
    const date = new Date(Date.UTC(Number(year.padStart(4, "20")), Number(month) - 1, Number(day)));

    if (
        Number.isNaN(date.getTime()) ||
        date.getUTCDate() !== Number(day) ||
        date.getUTCMonth() !== Number(month) - 1
    ) {
        return undefined;
    }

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
    publishedAt: entry.publishedAt,
    seo: entry.seo,
});
