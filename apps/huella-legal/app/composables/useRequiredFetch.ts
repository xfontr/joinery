import type { Ref } from "vue";
import type { FetchResult, TypedFetchRequest } from "#app";

type Read<R> = FetchResult<R, "get">;

interface RequiredFetch {
    <R extends TypedFetchRequest>(url: R): Promise<Ref<Read<R> | undefined>>;
    <R extends TypedFetchRequest>(url: R, fallback: () => Read<R>): Promise<Ref<Read<R>>>;
}

/** A cached read of one of the core's routes that fails the page when the route does. */
export const useRequiredFetch: RequiredFetch = async (url: string, fallback?: () => unknown) => {
    const request = useCachedFetch(url, { default: fallback });

    await useFailOnError(request);

    return request.data as Ref<never>;
};
