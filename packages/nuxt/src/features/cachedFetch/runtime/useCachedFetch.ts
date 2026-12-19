import { defineUseFetchAddon } from "#app";
// Not `#app`: Nuxt injects keys only into a `createUseFetch` imported from this exact path
import { createUseFetch } from "#app/composables/fetch";

const cacheAddon = defineUseFetchAddon<{
    /**
     * `false` fetches again on every mount, as plain `useFetch` does. For data that must be fresh.
     * @default true
     */
    cached?: boolean;
}>({
    setup: (options) => {
        if (options.cached === false) options.getCachedData = undefined;

        delete options.cached;
    },
});

/** `useFetch` that keeps each response for the whole visit and only fetches again on `refresh()`. */
export const useCachedFetch = createUseFetch({
    getCachedData: (key, nuxtApp, { cause }) =>
        cause === "refresh:manual" || cause === "refresh:hook"
            ? undefined
            : ((nuxtApp.payload.data[key] ?? nuxtApp.static.data[key]) as unknown),
    addons: [cacheAddon],
});
