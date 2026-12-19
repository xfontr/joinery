<template>
    <div v-if="about">
        <AboutIntro
            :portrait="about.portrait"
            :body="about.body"
            :credentials="about.credentials"
            page
        />
        <AboutCv
            :work="about.work"
            :education="about.education"
            :publications="about.publications"
            :memberships="about.memberships"
            :cv-url="about.cv"
        />
    </div>
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/sobre-mi/", fr: "/a-propos/" } } });

const { t, locale } = useI18n();

const { data: about } = await useAsyncData(`about-${locale.value}`, () =>
    queryCollection("about").where("stem", "=", `${locale.value}/about`).first(),
);

if (!about.value) throw createError({ status: 404, fatal: import.meta.client });

useSeoMeta({
    title: `${t("intro.pageTitle")} - ${t("site.name")}`,
    description: about.value?.body[0],
});
</script>
