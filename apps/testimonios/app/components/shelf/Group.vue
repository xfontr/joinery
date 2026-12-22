<template>
    <section class="site-wrap pt-12">
        <div class="mb-6 flex items-baseline justify-between gap-4 border-b border-default pb-3">
            <h2 class="font-serif text-shelf">{{ title }}</h2>
            <span class="font-sans text-meta text-muted">{{
                $t("shelf.count", books.length)
            }}</span>
        </div>
        <ul class="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            <li v-for="book in books" :key="book.slug">
                <ShelfCard :book />
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import type { ShelfBook } from "~/types/ShelfBook";

interface Props {
    title: string;
    books: ShelfBook[];
}

defineProps<Props>();
</script>
