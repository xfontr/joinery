import type { H3Event } from "h3";
import { listPostsMatching } from "#layers/articles/server/adapters/wordpress";

const { cache } = useRuntimeConfig().articles;

const readSearchMatches = defineCachedFunction(
    (event: H3Event, query: string): Promise<string[]> => listPostsMatching(event, query),
    {
        name: "search-matches",
        group: "articles",
        ...cache,
        // Storage cuts a key at "?" and folds "/" into ":", so a raw query could share another's
        getKey: (_event: H3Event, query: string) => encodeURIComponent(query),
    },
);

/** The ids of the posts WordPress matches on their body, which the index doesn't hold. */
export const getSearchMatches = async (event: H3Event, query?: string): Promise<Set<string>> =>
    // WordPress's search ignores case and runs of spaces, so the cache key does too
    query
        ? new Set(
              await readSearchMatches(event, query.toLocaleLowerCase("es").replace(/\s+/g, " ")),
          )
        : new Set();
