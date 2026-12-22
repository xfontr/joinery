<template>
    <div v-if="data">
        <HomeHero />
        <HomeAreas :items="data.home.areas" />
        <AboutIntro
            :portrait="data.about.portrait"
            :body="data.about.body"
            :credentials="data.about.credentials"
        />
        <HomeServices :items="data.home.services" />
        <TherapyCancerBand :book="data.therapies.book" />
        <HomeTestimonials :items="data.home.testimonials" />
        <PostsLatest :posts="data.latest" />
        <ContactSection>
            <ContactForm />
        </ContactSection>
    </div>
</template>

<script setup lang="ts">
const LATEST = 4;

const { t, locale } = useI18n();

const { data } = await useAsyncData(`home-${locale.value}`, async () => {
    const [home, about, therapies, latest] = await Promise.all([
        queryCollection("home").where("stem", "=", `${locale.value}/home`).first(),
        queryCollection("about").where("stem", "=", `${locale.value}/about`).first(),
        queryCollection("therapies").where("stem", "=", `${locale.value}/therapies`).first(),
        queryCollection("posts")
            .select(...POST_SUMMARY_FIELDS)
            .order("date", "DESC")
            .limit(LATEST)
            .all(),
    ]);

    if (!home || !about || !therapies) return null;

    return { home, about, therapies, latest: latest.map(toPostSummary) };
});

if (!data.value) throw createError({ status: 404, fatal: import.meta.client });

useSeoMeta({
    title: `${t("site.name")} - ${t("site.role")}`,
    description: t("hero.lead"),
});
</script>
