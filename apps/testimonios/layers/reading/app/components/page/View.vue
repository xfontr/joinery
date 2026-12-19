<template>
    <article v-if="page" class="site-wrap py-16 sm:py-24">
        <h1 class="mb-10 text-title">{{ page.title }}</h1>
        <ReadingProse :html="page.html" />
    </article>
</template>

<script setup lang="ts">
import type { Pagina } from "#layers/catalog/shared/types/Pagina";

interface Props {
    slug: string;
}

const props = defineProps<Props>();

const page = await useCatalogRead<Pagina>(
    () => `/api/pages/${props.slug}`,
    ({ title }) => title,
);
</script>
