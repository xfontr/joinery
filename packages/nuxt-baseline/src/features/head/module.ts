import { addPlugin, createResolver } from "@nuxt/kit";
import { defu } from "defu";
import type { Feature } from "../../feature";

export interface HeadOptions {
    ogImage?: string;
}

const resolver = createResolver(import.meta.url);

const head = {
    setup: (options, nuxt) => {
        const appConfig = nuxt.options.appConfig as { joinery?: { head?: HeadOptions } };
        appConfig.joinery = defu(appConfig.joinery, { head: options });

        // Appended, so it runs after @nuxtjs/i18n has provided `$i18n`
        addPlugin(resolver.resolve("./runtime/head"), { append: true });
    },
} satisfies Feature<HeadOptions>;

export default head;
