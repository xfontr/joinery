<template>
    <div>
        <BasePageHead :eyebrow="$t('prologues.eyebrow')" :title="$t('prologues.title')">
            {{ $t("prologues.intro") }}
        </BasePageHead>

        <section class="site-wrap border-t-2 border-accented pt-10 pb-16 sm:pb-24">
            <PeopleIndexGroups :groups="byVolume" titled />
        </section>
    </div>
</template>

<script setup lang="ts">
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const { t } = useI18n();

const { data: prologues, error } = await useFetch<TestimonioSummary[]>("/api/testimonios/prologo");

throwIfFailed(error);

const byVolume = computed(() => groupByVolume(prologues.value ?? [], t("prologues.noVolume")));

useSeoMeta({ title: () => t("prologues.title"), description: () => t("prologues.intro") });
</script>
