import type { SEO } from "@joinery/content";
import type { Picture } from "#layers/catalog/shared/types/Picture";

export interface Libro {
    slug: string;
    path: string;
    title: string;
    cover?: Picture;
    html: string;
    seo?: SEO;
}
