import type { Entry } from "@joinery/content";
import type { Libro } from "#layers/catalog/server/types/Libro";
import { toPicture } from "./picture";

export const toLibro = (entry: Entry): Libro => ({
    slug: entry.slug,
    path: `/obra/${entry.slug}/`,
    title: entry.title,
    cover: toPicture(entry.image, entry.title),
    html: entry.body.value,
    seo: entry.seo,
});
