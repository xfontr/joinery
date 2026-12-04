<template>
    <UContainer as="article" class="flex max-w-3xl flex-col gap-8 py-12 md:py-20">
        <h1 class="text-4xl/tight md:text-5xl/tight">{{ page.title }}</h1>
        <ContentRenderer :value="page" class="text-lg" />
    </UContainer>
</template>

<script setup lang="ts">
import type { PagesCollectionItem } from "@nuxt/content";

interface Props {
    page: PagesCollectionItem;
}

defineProps<Props>();
</script>
