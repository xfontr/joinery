<template>
    <div v-if="post">
        <PostsBody :post />
        <section v-if="more?.length" class="bg-muted py-24 md:py-32">
            <div class="site-wrap">
                <BaseSectionHead
                    :title="$t('publications.more')"
                    :to="$localePath('posts')"
                    :more="$t('latest.all')"
                />
                <PostsEntries :posts="more" />
            </div>
        </section>
    </div>
    <PageStandard v-else-if="page" :page />
</template>

<script setup lang="ts">
// Posts and legal pages exist in Spanish only, at their WordPress paths
definePageMeta({ i18n: false });

const MORE = 3;

const route = useRoute();
const slug = [route.params.slug].flat().filter(Boolean).join("/");

const { data: entry } = await useAsyncData(`entry-${slug}`, async () => {
    if (!slug) return null;

    const post = await queryCollection("posts").where("slug", "=", slug).first();
    if (post) {
        const more = await queryCollection("posts")
            .select(...POST_SUMMARY_FIELDS)
            .where("slug", "<>", slug)
            .order("date", "DESC")
            .limit(MORE)
            .all();
        return { post, more: more.map(toPostSummary) };
    }

    const page = await queryCollection("pages").where("slug", "=", slug).first();
    return page ? { page } : null;
});

const post = computed(() => entry.value?.post);
const more = computed(() => entry.value?.more);
const page = computed(() => entry.value?.page);

if (!entry.value) {
    // The server renders the error page either way, and Nitro logs every fatal error it serves
    throw createError({ status: 404, fatal: import.meta.client });
}

const item = entry.value.post ?? entry.value.page;
useSeoMeta({
    title: item?.seoTitle,
    description: item?.description,
    ogImage: item?.image,
    ogType: post.value ? "article" : "website",
});

if (post.value) {
    const { title, description, image, date, updated, lang } = post.value;
    useSchemaOrg([
        defineArticle({
            "@type": "BlogPosting",
            headline: title,
            description,
            image,
            datePublished: toInstant(date).toISOString(),
            dateModified: toInstant(updated).toISOString(),
            inLanguage: lang,
            author: { "@id": "#identity" },
        }),
    ]);
}
</script>
