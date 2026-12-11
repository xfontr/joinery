export default defineNuxtConfig({
    runtimeConfig: {
        catalog: {
            cache: { maxAge: 60 * 60, swr: true },
        },
    },

    $development: {
        runtimeConfig: {
            catalog: {
                cache: { maxAge: 60 * 5, swr: false },
            },
        },
    },
});
