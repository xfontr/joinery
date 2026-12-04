<template>
    <div v-if="therapies">
        <BasePageIntro :title="$t('therapies.title')" :lead="$t('therapies.lead')" />
        <TherapyConcerns :items="therapies.concerns">
            <TherapyCourtReferral class="mt-16 max-w-xl" />
        </TherapyConcerns>
        <TherapyCancerBand :book="therapies.book" />
        <ContactSection>
            <ContactForm />
        </ContactSection>
    </div>
</template>

<script setup lang="ts">
definePageMeta({ path: "/terapias/" });

const { t } = useI18n();

const { data: therapies } = await useAsyncData("therapies", () =>
    queryCollection("therapies").first(),
);

useSeoMeta({
    title: `${t("therapies.title")} - ${t("site.name")}`,
    description: t("therapies.lead"),
});
</script>
