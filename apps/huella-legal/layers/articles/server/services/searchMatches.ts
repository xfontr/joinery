import type { H3Event } from "h3";
import { listPostsMatching } from "#layers/articles/server/adapters/wordpress";
import { defineArticlesCache } from "#layers/articles/server/utils/defineArticlesCache";

const readSearchMatches = defineArticlesCache(
    "search-matches",
    (event: H3Event, query: string) => listPostsMatching(event, query),
    // Storage cuts a key at "?" and folds "/" into ":", so a raw query could share another's
    (query) => encodeURIComponent(query),
);

/**
 * The ids of the posts WordPress matches on their body, which the index doesn't hold; none when
 * WordPress can't be read, so the index still answers.
 */
export const getSearchMatches = async (event: H3Event, query?: string): Promise<Set<string>> => {
    if (!query) return new Set();

    // WordPress's search ignores case and runs of spaces, so the cache key does too
    const matches = await readSearchMatches(
        event,
        query.toLocaleLowerCase("es").replace(/\s+/g, " "),
    ).catch((cause: Error): string[] => {
        useNitroApp().captureError(cause, { event, tags: ["request"] });

        return [];
    });

    return new Set(matches);
};
