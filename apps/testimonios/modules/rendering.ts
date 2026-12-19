import {
    createProvider,
    MAX_PER_PAGE,
    OfetchHttpClient,
    type VendorConfig,
} from "@joinery/content";
import { defineNuxtModule, extendRouteRules } from "nuxt/kit";
import { ofetch } from "ofetch";
import { STANDARD_PAGES, TESTIMONIO_KINDS, VOLUME_PAGES } from "../layers/catalog/shared/constants";
import { readAllPages } from "../layers/catalog/server/utils/readAllPages";
// The node tsconfig a module builds under leaves out the layer's WordPress types
import type {} from "../layers/catalog/shared/resources";

// The page shell renders only the WordPress pages it assigns a template
const SHELL_PAGES = new Set<string>([...STANDARD_PAGES, ...Object.keys(VOLUME_PAGES)]);

const listContentRoutes = async (vendor: VendorConfig): Promise<string[]> => {
    const provider = await createProvider(
        vendor,
        new OfetchHttpClient(ofetch.create({ baseURL: vendor.baseURL })),
    );
    const slugs = (resource: (typeof TESTIMONIO_KINDS)[number] | "obra" | "pages") =>
        readAllPages((page) =>
            provider.listEntries(resource, { page, perPage: MAX_PER_PAGE }),
        ).then((entries) => entries.map(({ slug }) => slug));
    const [testimonios, obras, pages] = await Promise.all([
        Promise.all(
            TESTIMONIO_KINDS.map(async (kind) =>
                (await slugs(kind)).map((slug) => `/${kind}/${slug}/`),
            ),
        ),
        slugs("obra"),
        slugs("pages"),
    ]);

    return [
        ...testimonios.flat(),
        ...obras.map((slug) => `/obra/${slug}/`),
        ...pages.filter((slug) => SHELL_PAGES.has(slug)).map((slug) => `/${slug}/`),
    ];
};

/** Prerenders every testimonio, book and shell page, which nothing else links to before the indexes. */
export default defineNuxtModule({
    meta: { name: "rendering" },

    setup: (_options, { options, hook }) => {
        // Every page is a file on Cloudflare Pages. The rule keeps ~6,000 routes out of the app
        // manifest, and tells the client a page's data is in its `_payload.json`
        extendRouteRules("/**", { prerender: true });
        extendRouteRules("/api/**", { prerender: false });

        if (options._prepare || options.dev) return;

        // CI's e2e build has no WordPress and serves every page at runtime from its fakes
        const baseURL = process.env.NUXT_CONTENT_VENDOR_BASE_URL;

        // Nuxt, the sitemap and the crawler add pages that read content, and each would bake in a
        // failed read, since the fakes only answer the built server
        if (!baseURL) {
            hook("nitro:config", (config) => {
                const listed = new Set(config.prerender?.routes);
                // The home and the feed read content as well
                listed.delete("/");
                listed.delete("/feed.xml");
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
            for (const route of await listContentRoutes({ ...vendor, baseURL })) routes.add(route);
        });
    },
});
