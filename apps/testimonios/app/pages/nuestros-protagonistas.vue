<template>
    <div>
        <BasePageHead :eyebrow="$t('protagonists.eyebrow')" :title="$t('protagonists.title')">
            {{ $t("protagonists.intro") }}
        </BasePageHead>

        <section class="site-wrap pb-16 sm:pb-24">
            <PeopleAzIndex :people="people ?? []">{{ $t("protagonists.index") }}</PeopleAzIndex>
        </section>

        <HomeFounder
            :eyebrow="$t('founder.eyebrow')"
            name="Àngel Font"
            :lead="$t('founder.lead')"
            :photo
            :alt="$t('founder.alt')"
            :caption="$t('founder.caption')"
            class="border-t border-default"
        >
            <I18nT keypath="founder.text" tag="p">
                <template #book><i>La transición política española</i></template>
                <template #director><b>Àldric Font</b></template>
            </I18nT>
        </HomeFounder>
    </div>
</template>

<script setup lang="ts">
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import photo from "~/assets/founder.jpg";
import type { IndexEntry } from "~/types/IndexEntry";

const { t } = useI18n();

// Only what the index prints reaches the payload, which carries some 5,800 names
const { data: people, error } = await useFetch("/api/testimonios/entrevista", {
    transform: (list: TestimonioSummary[]): IndexEntry[] =>
        list.map(({ name, role, path }) => ({ name, role, to: path })),
});

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (error.value) {
    throw createError({
        status: error.value.statusCode,
        statusText: error.value.statusMessage,
        fatal: import.meta.client,
    });
}

useSeoMeta({ title: () => t("protagonists.title"), description: () => t("protagonists.intro") });
</script>
