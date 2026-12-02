import { addPlugin, createResolver } from "@nuxt/kit";
import { defu } from "defu";
import type { Feature } from "../../feature";

export interface HeadOptions {
    ogImage?: string;
}

const resolver = createResolver(import.meta.url);

const head = {
    setup: (options, nuxt) => {
        nuxt.options.appConfig = defu(nuxt.options.appConfig, { joinery: { head: options } });

        addPlugin(resolver.resolve("./runtime/head"));
    },
} satisfies Feature<HeadOptions>;

export default head;
