<template>
    <div class="site-wrap pt-12 pb-20">
        <article class="max-w-176">
            <h1 class="text-3xl/9 md:text-4xl/10 lg:text-5xl/13.5">
                {{ page.title }}
            </h1>
            <PageProse :value="page" class="mt-8" />
        </article>
    </div>
</template>

<script setup lang="ts">
import type { PagesCollectionItem } from "@nuxt/content";

interface Props {
    page: PagesCollectionItem;
}

defineProps<Props>();
</script>
