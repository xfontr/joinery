<template>
    <ContentRenderer :value class="text-lg/7.25" />
</template>

<script setup lang="ts">
import type { PagesCollectionItem, PostsCollectionItem } from "@nuxt/content";

interface Props {
    value: PostsCollectionItem | PagesCollectionItem;
}

defineProps<Props>();
</script>
