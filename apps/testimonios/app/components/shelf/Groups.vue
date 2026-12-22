<template>
    <div>
        <ShelfGroup
            v-for="group in groups"
            :key="group.key"
            :title="group.title"
            :books="group.books"
        />
        <p v-if="!groups.length" class="site-wrap pt-12 text-lead">{{ $t("shelf.none") }}</p>
    </div>
</template>

<script setup lang="ts">
import type { ShelfBook } from "~/types/ShelfBook";

interface Props {
    groups: { key: string; title: string; books: ShelfBook[] }[];
}

defineProps<Props>();
</script>
