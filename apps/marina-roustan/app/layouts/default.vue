<template>
    <div class="flex min-h-dvh flex-col">
        <a
            href="#contenido"
            class="sr-only z-60 rounded-sm bg-primary text-sm font-semibold text-inverted focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3"
            >{{ $t("a11y.skip") }}</a
        >

        <ShellSiteHeader />

        <UMain id="contenido" tabindex="-1" class="min-h-0 flex-1 outline-none">
            <slot />
        </UMain>

        <ShellSiteFooter />
    </div>
</template>

<script setup lang="ts">
import { PORTRAIT } from "#shared/constants";

const { t } = useI18n();
const localeHead = useLocaleHead();
const route = useRoute();
const { contact } = useAppConfig().site;
const { url } = useSiteConfig();

// i18n's `baseUrl` is the production origin, so a preview's alternates would point off it
const onThisOrigin = (href: unknown): string =>
    new URL(new URL(String(href), url).pathname, url).href;

// `nuxt-seo-utils` already writes an absolute canonical and `og:url`
useHead(() =>
    route.meta.i18n === false
        ? {}
        : {
              link: localeHead.value.link
                  .filter((link) => link.rel === "alternate")
                  .map((link) => ({ ...link, href: onThisOrigin(link.href) })),
              meta: localeHead.value.meta.filter((meta) => meta.property !== "og:url"),
          },
);

useSeoMeta({
    description: t("site.description"),
    ogImage: PORTRAIT,
});

useSchemaOrg([
    defineLocalBusiness({
        "@id": `${url}/#practice`,
        "@type": "ProfessionalService",
        name: t("site.name"),
        description: t("site.description"),
        telephone: contact.phone,
        email: contact.email,
        address: {
            streetAddress: contact.address,
            postalCode: contact.postalCode,
            addressLocality: contact.locality,
            addressCountry: "ES",
        },
        founder: { "@id": `${url}/#identity` },
    }),
]);
</script>
