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
const { t } = useI18n();
const localeHead = useLocaleHead();
const route = useRoute();
const { contact } = useAppConfig().site;
const { url } = useSiteConfig();

// `nuxt-seo-utils` already writes an absolute canonical and `og:url`; the module's are relative
useHead(() =>
    route.meta.i18n === false
        ? {}
        : {
              link: localeHead.value.link
                  .filter((link) => link.rel === "alternate")
                  .map((link) => ({ ...link, href: new URL(String(link.href), url).href })),
              meta: localeHead.value.meta.filter((meta) => meta.property !== "og:url"),
          },
);

useSeoMeta({
    description: t("site.description"),
    ogImage: "/media/2022/04/marina-roustan-psicologa-barcelona.png",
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
