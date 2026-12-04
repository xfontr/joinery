<template>
    <PostsBody v-if="post" :post />
    <PageStandard v-else-if="page" :page />
</template>

<script setup lang="ts">
const route = useRoute();
const slug = [route.params.slug].flat().filter(Boolean).join("/");

const { data: entry } = await useAsyncData(`entry-${slug}`, async () => {
    if (!slug) return null;

    const post = await queryCollection("posts").where("slug", "=", slug).first();
    if (post) return { post };

    const page = await queryCollection("pages").where("slug", "=", slug).first();
    return page ? { page } : null;
});

const post = computed(() => entry.value?.post);
const page = computed(() => entry.value?.page);

if (!entry.value) {
    // The server renders the error page either way, and Nitro logs every fatal error it serves
    throw createError({ status: 404, fatal: import.meta.client });
}

const item = entry.value.post ?? entry.value.page;
useSeoMeta({ title: item?.seoTitle, description: item?.description });
</script>
