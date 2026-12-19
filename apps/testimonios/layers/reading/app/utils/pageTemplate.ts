import { STANDARD_PAGES, VOLUME_PAGES } from "#layers/catalog/shared/constants";

export type PageTemplate = "standard" | "libro";

const STANDARD = new Set<string>(STANDARD_PAGES);

/** The template the code assigns a WordPress page at `/<slug>/`, or none for a page it doesn't show. */
export const pageTemplate = (slug: string): PageTemplate | undefined => {
    if (STANDARD.has(slug)) return "standard";
    if (Object.hasOwn(VOLUME_PAGES, slug)) return "libro";

    return undefined;
};
