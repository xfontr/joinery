<template>
    <LibroView v-if="libro" :libro />
</template>

<script setup lang="ts">
import type { Libro } from "#layers/catalog/shared/types/Libro";

interface Props {
    slug: string;
}

const { slug } = defineProps<Props>();

const libro = await useCatalogRead<Libro>(
    () => `/api/volumenes/${slug}`,
    ({ title }) => title,
);
</script>
