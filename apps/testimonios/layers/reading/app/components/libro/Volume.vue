<template>
    <LibroView v-if="libro" :libro />
</template>

<script setup lang="ts">
import type { Libro } from "#layers/catalog/shared/types/Libro";

interface Props {
    slug: string;
}

const props = defineProps<Props>();

const libro = await useCatalogRead<Libro>(
    () => `/api/volumenes/${props.slug}`,
    ({ title }) => title,
);
</script>
