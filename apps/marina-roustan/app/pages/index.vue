<template>
    <div v-if="data">
        <HomeHero />
        <HomeAreas :items="data.home.areas" />
        <AboutHola
            :portrait="data.about.portrait"
            :body="data.about.body"
            :credentials="data.about.credentials"
            :articles="data.articles"
        />
        <HomeServices :items="data.home.services" />
        <TherapyCancerBand :book="data.therapies.book" />
        <HomeTestimonials :items="data.home.testimonials" />
        <PostsLatest :posts="data.latest" />
        <ContactSection>
            <ContactForm />
        </ContactSection>
        <ShellCallBar />
    </div>
</template>

<script setup lang="ts">
const LATEST = 4;

const { t } = useI18n();

const { data } = await useAsyncData("home", async () => {
    const [home, about, therapies, articles, latest] = await Promise.all([
        queryCollection("home").first(),
        queryCollection("about").first(),
        queryCollection("therapies").first(),
        queryCollection("posts").count(),
        queryCollection("posts")
            .select(...POST_SUMMARY_FIELDS)
            .order("date", "DESC")
            .limit(LATEST)
            .all(),
    ]);
    if (!home || !about || !therapies) return null;
    return { home, about, therapies, articles, latest: latest.map(toPostSummary) };
});

useSeoMeta({
    title: `${t("site.name")} - ${t("site.role")}`,
    description: t("hero.lead"),
});
</script>
