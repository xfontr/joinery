import type { Ref } from "vue";
import type { FetchResult, TypedFetchRequest } from "#app";

/** A cached read of one of the app's routes that fails the page when the route does. */
export const useRequiredFetch = async <R extends TypedFetchRequest>(
    url: R,
): Promise<Ref<FetchResult<R, "get">>> => {
    const { data, error } = await useCachedFetch(url as string);

    if (error.value) {
        throw createError({ status: error.value.status ?? 500, fatal: import.meta.client });
    }

    return data as Ref<FetchResult<R, "get">>;
};
