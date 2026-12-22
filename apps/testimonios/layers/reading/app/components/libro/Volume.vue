<template>
    <LibroView v-if="libro" :libro />
</template>

<script setup lang="ts">
interface Props {
    slug: string;
}

const { slug } = defineProps<Props>();

const libro = await useCatalogRead(
    () => `/api/volumenes/${slug}`,
    ({ title }) => title,
);
</script>
