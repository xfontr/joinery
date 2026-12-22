<template>
    <ul class="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
        <li
            v-for="(article, index) in articles"
            :key="article.id"
            :class="index === orphan && 'md:hidden lg:block'"
        >
            <SummaryCard :article variant="media" />
        </li>
    </ul>
</template>

<script setup lang="ts">
interface Props {
    articles: ArticleSummary[];
    hideOrphan?: boolean;
}

const { hideOrphan, articles } = defineProps<Props>();

const orphan = computed<number>(() =>
    hideOrphan && articles.length > 1 && articles.length % 2 === 1
        ? articles.length - 1
        : -1,
);
</script>
