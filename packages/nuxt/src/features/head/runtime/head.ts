import { defineNuxtPlugin, useAppConfig, useHead, useNuxtApp, useSeoMeta } from "#app";
import type { HeadOptions } from "../module";

interface I18n {
    localeProperties: { value: { language?: string } };
}

// A plugin rather than `app.vue`, because `error.vue` renders in its place
export default defineNuxtPlugin(() => {
    const { localeProperties } = (useNuxtApp() as unknown as { $i18n: I18n }).$i18n;

    const { ogImage } =
        (useAppConfig() as { joinery?: { head?: HeadOptions } }).joinery?.head ?? {};

    useHead({ htmlAttrs: { lang: () => localeProperties.value.language } });

    if (!ogImage) return;

    // `nuxt-seo-utils` makes the path absolute, and drops these sizes when a page sets its own image
    useSeoMeta({
        ogImage,
        ogImageWidth: 1200,
        ogImageHeight: 630,
        twitterCard: "summary_large_image",
    });
});
