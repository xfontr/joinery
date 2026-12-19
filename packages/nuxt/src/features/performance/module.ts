import { defu } from "defu";
import type { Feature } from "../../feature";

const performance = {
    setup: (_options, nuxt) => {
        nuxt.options.features.inlineStyles = true;
        nuxt.options.experimental.defaults.nuxtLink = defu(
            { prefetchOn: { visibility: false, interaction: true } },
            nuxt.options.experimental.defaults.nuxtLink,
        );

        if (nuxt.options.dev || nuxt.options.test) return;

        nuxt.hook("build:manifest", (manifest) => {
            for (const chunk of Object.values(manifest)) {
                chunk.prefetch = false;
                if (chunk.resourceType === "script") chunk.preload = false;
            }
        });
    },
} satisfies Feature<object>;

export default performance;
