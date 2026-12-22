import type { SEO } from "@joinery/content";

interface Readable {
    seo?: SEO;
}

/** Reads one catalog route for a page, which a missing entry turns into that page's 404. */
export const useCatalogRead = async <T extends Readable>(
    url: () => string,
    title: (item: T) => string,
) => {
    const request = useFetch<T>(url);
    const { data, error } = request;

    // Before the await, which ends the component's setup context
    useSeoMeta({
        title: () => data.value && title(data.value as T),
        description: () => data.value?.seo?.description,
        robots: () => (data.value?.seo?.noindex ? "noindex" : undefined),
    });

    await request;

    throwIfFailed(error);

    return data;
};
