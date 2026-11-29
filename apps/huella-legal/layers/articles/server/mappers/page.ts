import type { Entry } from "@joinery/content";
import type { Page } from "#layers/articles/shared/types/Page";
import { type Origins, toArticleBody } from "./articleBody";

export const toPermalink = (slug: string, siteUrl: string): string =>
    new URL(`${slug}/`, siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`).href;

export const toPage = (entry: Entry, origins: Origins): Page => ({
    id: entry.id,
    slug: entry.slug,
    title: entry.title,
    body: toArticleBody(entry.body.value, origins),
    seo: entry.seo,
    permalink: toPermalink(entry.slug, origins.siteUrl),
});
