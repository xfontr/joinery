import { fileURLToPath } from "node:url";
import { defu } from "defu";
import type { Feature } from "../../feature";

export interface SeoOptions {
    aiCrawlers?: "block" | "allow";
    sitemap?: boolean;
    schemaOrg?: boolean;
}

// Crawlers that train models rather than send visitors; search engines stay open
const AI_CRAWLERS = [
    "GPTBot",
    "CCBot",
    "Google-Extended",
    "ClaudeBot",
    "Bytespider",
    "meta-externalagent",
    "Applebot-Extended",
];

// A path keeps resolution inside this package; an app that doesn't list these can't resolve them
const ownModule = (id: string): string => fileURLToPath(import.meta.resolve(id));

const seo = {
    // nuxt-seo-utils goes last, or its polyfills shadow nuxt-schema-org's composables
    dependencies: (options) => ({
        [ownModule("@nuxtjs/robots")]: {
            defaults: {
                header: false,
                groups:
                    options.aiCrawlers === "block"
                        ? [{ userAgent: AI_CRAWLERS, disallow: ["/"] }]
                        : [],
            },
        },
        ...(options.sitemap ? { [ownModule("@nuxtjs/sitemap")]: {} } : {}),
        ...(options.schemaOrg ? { [ownModule("nuxt-schema-org")]: {} } : {}),
        [ownModule("nuxt-seo-utils")]: {},
    }),

    setup: (_options, nuxt) => {
        const config = nuxt.options as unknown as { site?: Record<string, unknown> };

        // Dependencies install after this module, so nuxt-site-config reads the merged value
        config.site = defu(config.site, { separator: "-" });
    },
} satisfies Feature<SeoOptions>;

export default seo;
