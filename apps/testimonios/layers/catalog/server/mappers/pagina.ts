import type { Entry } from "@joinery/content";
import type { Pagina } from "#layers/catalog/shared/types/Pagina";
import { toSafeHtml } from "#layers/catalog/server/utils/safeHtml";

export const toPagina = (entry: Entry): Pagina => ({
    slug: entry.slug,
    title: entry.title,
    html: toSafeHtml(entry.body.value),
    seo: entry.seo,
});
