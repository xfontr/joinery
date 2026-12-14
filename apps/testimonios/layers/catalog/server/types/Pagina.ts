import type { SEO } from "@joinery/content";

export interface Pagina {
    slug: string;
    title: string;
    html: string;
    seo?: SEO;
}
