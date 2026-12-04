<template>
    <main v-if="entry">
        <h1>{{ entry.title }}</h1>
        <ContentRenderer :value="entry" />
    </main>
</template>

<script setup lang="ts">
const route = useRoute();
const slug = [route.params.slug].flat().filter(Boolean).join("/");

const { data: entry } = await useAsyncData(`entry-${slug}`, async () => {
    if (!slug) return null;

    return (
        (await queryCollection("posts").where("slug", "=", slug).first()) ??
        (await queryCollection("pages").where("slug", "=", slug).first())
    );
});

if (!entry.value) {
    // The server renders the error page either way, and Nitro logs every fatal error it serves
    throw createError({ status: 404, fatal: import.meta.client });
}

useSeoMeta({ title: entry.value.seoTitle, description: entry.value.description });
</script>
