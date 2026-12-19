import { createError, defineNuxtPlugin } from "#app";

// `@nuxtjs/i18n` types `$i18n` only inside an app's generated `.nuxt`, which this package has none of
interface LocaleMessages {
    locale: { value: string };
    getLocaleMessage: (locale: string) => object;
}

/**
 * `@nuxtjs/i18n` catches a failed locale load, warns and renders raw keys with a 200 that a CDN
 * or prerender keeps; this fails that render with a 502 instead.
 */
export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.hooks.hook("app:rendered", () => {
        const i18n = nuxtApp.$i18n as LocaleMessages;

        if (nuxtApp.payload.error || Object.keys(i18n.getLocaleMessage(i18n.locale.value)).length)
            return;

        nuxtApp.payload.error = createError({
            statusCode: 502,
            statusMessage: "Translations unavailable",
        });
    });
});
