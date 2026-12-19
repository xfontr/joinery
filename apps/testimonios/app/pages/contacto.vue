<template>
    <section data-dark class="flex-1 py-16 sm:py-24">
        <div class="site-wrap grid gap-12 lg:grid-cols-[6fr_5fr] lg:gap-18">
            <div>
                <p class="mb-3.5 eyebrow">{{ $t("contact.eyebrow") }}</p>
                <h1 class="text-title">{{ $t("contact.title") }}</h1>
                <p class="mt-3.5 max-w-[44ch] text-muted">{{ $t("contact.lead") }}</p>
                <ULink
                    raw
                    :to="site.contact.phoneHref"
                    class="mt-8 mb-6 inline-block min-h-11 border-b-2 border-primary font-serif text-phone"
                >
                    {{ site.contact.phone }}
                </ULink>
                <address class="font-sans text-body not-italic">
                    <ULink
                        raw
                        :to="`mailto:${site.contact.email}`"
                        class="inline-flex min-h-11 items-center hover:underline"
                    >
                        {{ site.contact.email }}
                    </ULink>
                    <br />
                    {{ site.contact.address }}
                </address>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
const { t } = useI18n();
const { site } = useAppConfig();

useSeoMeta({ title: () => t("contact.eyebrow"), description: () => t("contact.lead") });
</script>
