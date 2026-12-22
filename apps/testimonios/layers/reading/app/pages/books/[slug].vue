<template>
    <LibroView v-if="libro" :libro />
</template>

<script setup lang="ts">
definePageMeta({ name: "book", path: "/obra/:slug/" });

const route = useRoute();

const libro = await useCatalogRead(
    () => `/api/obras/${(route.params as { slug: string }).slug}`,
    ({ title }) => title,
);
</script>
