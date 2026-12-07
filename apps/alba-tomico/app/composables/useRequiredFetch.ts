import type { Ref } from "vue";

/** A cached read of one of the app's routes that fails the page when the route does. */
export const useRequiredFetch = async <T>(url: string): Promise<Ref<T>> => {
    const { data, error } = await useCachedFetch<T>(url);

    if (error.value) {
        throw createError({ status: error.value.status ?? 500, fatal: import.meta.client });
    }

    return data as Ref<T>;
};
