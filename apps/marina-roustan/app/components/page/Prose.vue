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

<!-- Unlayered, so it outranks the margins and weights Nuxt UI's prose components set as utilities -->
<style scoped>
:deep(*) {
    margin-block: 0;
}
:deep(* + *) {
    margin-top: 1em;
}
:deep(:is(h2, h3)) {
    margin-top: 2em;
    font-size: 1.5rem;
    font-weight: 400;
    line-height: 1.25;
}
:deep(:is(h2, h3) > a > span) {
    display: none;
}
:deep(:is(ol, ul)) {
    padding-left: 1.5rem;
}
:deep(li) {
    padding-left: 0;
    line-height: inherit;
}
:deep(li + li) {
    margin-top: 0.4em;
}
:deep(li::marker) {
    color: inherit;
}
:deep(a) {
    border: 0;
    color: var(--ui-text-highlighted);
    font-weight: inherit;
    text-decoration: underline;
    text-underline-offset: 0.2em;
}
:deep(:is(h2, h3) a) {
    text-decoration: none;
}
</style>
