import type { SEO } from "@joinery/content";
import type { FetchResult, TypedFetchRequest } from "#app";

interface Readable {
    seo?: SEO;
}

/** Reads one catalog route for a page, which a missing entry turns into that page's 404. */
export const useCatalogRead = async <R extends TypedFetchRequest>(
    url: () => R,
    title: (item: FetchResult<R, "get">) => string,
) => {
    const request = useFetch(url);
    const { data, error } = request;
    // Every catalog route answers with an `seo` block, which a generic route can't promise
    const seo = () => (data.value as Readable | undefined)?.seo;

    // Before the await, which ends the component's setup context
    useSeoMeta({
        title: () => data.value && title(data.value),
        description: () => seo()?.description,
        robots: () => (seo()?.noindex ? "noindex" : undefined),
    });

    await request;

    throwIfFailed(error);

    return data;
};
