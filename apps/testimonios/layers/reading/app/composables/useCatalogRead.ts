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

    // The server renders the error page either way, and Nitro logs every fatal error it serves
    if (error.value) {
        throw createError({
            status: error.value.status,
            statusText: error.value.statusText,
            fatal: import.meta.client,
        });
    }

    return data;
};
