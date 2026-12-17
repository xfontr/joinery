<template>
    <div v-if="therapies">
        <BasePageIntro :title="$t('therapies.title')" :lead="$t('therapies.lead')" />
        <TherapyConcerns :items="therapies.concerns">
            <TherapyCourtReferral class="mt-12 min-[62.5rem]:max-w-xl" />
        </TherapyConcerns>
        <TherapyCancerBand :book="therapies.book" />
        <ContactSection>
            <ContactForm />
        </ContactSection>
    </div>
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/terapias/", fr: "/therapies/" } } });

const { t, locale } = useI18n();

const { data: therapies } = await useAsyncData(`therapies-${locale.value}`, () =>
    queryCollection("therapies").where("stem", "=", `${locale.value}/therapies`).first(),
);

if (!therapies.value) throw createError({ status: 404, fatal: import.meta.client });

useSeoMeta({
    title: `${t("therapies.title")} - ${t("site.name")}`,
    description: t("therapies.lead"),
});
</script>
