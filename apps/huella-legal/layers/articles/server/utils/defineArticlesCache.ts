import type { H3Event } from "h3";

/** A cached WordPress read that lives for the window `articles.cache` sets. */
export const defineArticlesCache = <T, Args extends unknown[]>(
    name: string,
    read: (event: H3Event, ...args: Args) => Promise<T>,
    getKey: (...args: Args) => string,
) =>
    defineCachedFunction(read, {
        name,
        group: "articles",
        ...useRuntimeConfig().articles.cache,
        getKey: (_event: H3Event, ...args: Args) => getKey(...args),
    });
