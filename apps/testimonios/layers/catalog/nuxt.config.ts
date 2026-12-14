export default defineNuxtConfig({
    modules: ["@nuxt/image"],

    // Set explicitly: the `cloudflare_pages` preset would otherwise resolve to `none` and ship the
    // WordPress originals
    image: {
        provider: "ipxStatic",
        quality: 70,
        domains: ["www.testimoniosparalahistoria.com"],
    },

    nitro: {
        hooks: {
            // An upload IPX can't read, such as one WordPress links but no longer holds, leaves one
            // broken picture, as on the live site, instead of failing the whole deploy
            "prerender:generate": (route, nitro) => {
                if (!route.route.startsWith("/_ipx/") || !route.error) return;

                nitro.logger.warn(`[images] no rendition, the upload failed: ${route.route}`);
                route.error = undefined;
                route.skip = true;
            },
        },
    },

    routeRules: {
        "/_ipx/**": { headers: { "cache-control": "public, max-age=86400" } },
    },

    runtimeConfig: {
        catalog: {
            cache: { maxAge: 60 * 60, swr: true },
        },
    },

    $development: {
        // `@nuxt/image` 2.2 mounts no `/_ipx` route in dev for `ipxStatic`, so every image 404s
        image: { provider: "ipx" },
        runtimeConfig: {
            catalog: {
                cache: { maxAge: 60 * 5, swr: false },
            },
        },
    },
});
