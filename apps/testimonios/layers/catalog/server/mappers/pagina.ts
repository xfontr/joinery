import type { Entry, SEO } from "@joinery/content";
import { toSafeHtml } from "#layers/catalog/server/utils/safeHtml";

export interface Pagina {
    slug: string;
    title: string;
    html: string;
    seo?: SEO;
}

export const toPagina = (entry: Entry): Pagina => ({
    slug: entry.slug,
    title: entry.title,
    html: toSafeHtml(entry.body.value),
    seo: entry.seo,
});
