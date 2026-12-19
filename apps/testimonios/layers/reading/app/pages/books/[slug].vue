<template>
    <LibroView v-if="libro" :libro />
</template>

<script setup lang="ts">
import type { Libro } from "#layers/catalog/shared/types/Libro";

definePageMeta({ name: "book", path: "/obra/:slug/" });

const route = useRoute();

const libro = await useCatalogRead<Libro>(
    () => `/api/obras/${(route.params as { slug: string }).slug}`,
    ({ title }) => title,
);
</script>
