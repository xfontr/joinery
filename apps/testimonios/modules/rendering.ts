import {
    createProvider,
    MAX_PER_PAGE,
    OfetchHttpClient,
    type VendorConfig,
} from "@joinery/content";
import { defineNuxtModule, extendRouteRules } from "nuxt/kit";
import { ofetch } from "ofetch";
import { TESTIMONIO_KINDS } from "../layers/catalog/shared/constants";
import { readAllPages } from "../layers/catalog/server/utils/readAllPages";
// The node tsconfig a module builds under leaves out the layer's WordPress types
import type {} from "../layers/catalog/shared/resources";

const listTestimonioRoutes = async (vendor: VendorConfig): Promise<string[]> => {
    const provider = await createProvider(
        vendor,
        new OfetchHttpClient(ofetch.create({ baseURL: vendor.baseURL })),
    );
    const routes = await Promise.all(
        TESTIMONIO_KINDS.map(async (kind) => {
            const entries = await readAllPages((page) =>
                provider.listEntries(kind, { page, perPage: MAX_PER_PAGE }),
            );

            return entries.map(({ slug }) => `/${kind}/${slug}/`);
        }),
    );

    return routes.flat();
};

/** Prerenders every interview and prologue, which nothing else links to before the A–Z index. */
export default defineNuxtModule({
    meta: { name: "rendering" },

    setup: (_options, { options, hook }) => {
        // Every page is a file on Cloudflare Pages. The rule keeps ~6,000 routes out of the app
        // manifest, and tells the client a page's data is in its `_payload.json`
        extendRouteRules("/**", { prerender: true });
        extendRouteRules("/api/**", { prerender: false });

        // CI's e2e build has no WordPress and serves every page at runtime from its fakes
        const baseURL = process.env.NUXT_CONTENT_VENDOR_BASE_URL;

        if (options._prepare || options.dev) return;

        // Nuxt and the sitemap add every static page, and one reading content would bake in a failed
        // read, since the fakes only answer the built server
        if (!baseURL) {
            hook("nitro:config", (config) => {
                const listed = new Set(config.prerender?.routes);
                // A listed page's data is a file too, which the client asks for
                const unlisted = (route: string): boolean =>
                    !listed.has(route.replace(/_payload\.json$/, ""));

                config.prerender = {
                    ...config.prerender,
                    ignore: [...(config.prerender?.ignore ?? []), unlisted],
                };
            });
            return;
        }

        const { vendor } = options.runtimeConfig.content;

        hook("prerender:routes", async ({ routes }) => {
            for (const route of await listTestimonioRoutes({ ...vendor, baseURL }))
                routes.add(route);
        });
    },
});
