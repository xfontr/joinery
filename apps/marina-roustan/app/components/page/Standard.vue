<template>
    <article class="mx-auto max-w-196 px-5 pt-12 pb-20 min-[900px]:px-10">
        <h1 class="text-3xl/9 md:text-4xl/10 lg:text-5xl/13.5">
            {{ page.title }}
        </h1>
        <PageProse :value="page" class="mt-8" />
    </article>
</template>

<script setup lang="ts">
import type { PagesCollectionItem } from "@nuxt/content";

interface Props {
    page: PagesCollectionItem;
}

defineProps<Props>();
</script>
