<template>
    <PageView v-if="template === 'standard'" :slug />
    <LibroVolume v-else :slug />
</template>

<script setup lang="ts">
definePageMeta({ name: "page", path: "/:slug/" });

const { slug } = useRoute().params as { slug: string };
const template = pageTemplate(slug);

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (!template) throw createError({ status: 404, fatal: import.meta.client });
</script>
