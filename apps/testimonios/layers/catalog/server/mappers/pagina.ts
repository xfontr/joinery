import type { Entry } from "@joinery/content";
import type { Pagina } from "#layers/catalog/server/types/Pagina";

export const toPagina = (entry: Entry): Pagina => ({
    slug: entry.slug,
    title: entry.title,
    html: entry.body.value,
    seo: entry.seo,
});
