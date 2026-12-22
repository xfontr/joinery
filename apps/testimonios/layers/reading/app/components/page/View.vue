<template>
    <article v-if="page" class="site-wrap py-16 sm:py-24">
        <h1 class="mb-10 text-title">{{ page.title }}</h1>
        <ReadingProse :html="page.html" />
    </article>
</template>

<script setup lang="ts">
interface Props {
    slug: string;
}

const { slug } = defineProps<Props>();

const page = await useCatalogRead(
    () => `/api/pages/${slug}`,
    ({ title }) => title,
);
</script>
