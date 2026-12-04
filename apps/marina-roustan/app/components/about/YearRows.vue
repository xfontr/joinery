<template>
    <ol class="border-b border-default">
        <li
            v-for="row in rows"
            :key="row.text"
            class="grid gap-x-8 gap-y-1 border-t border-default py-4 md:grid-cols-[5rem_1fr]"
        >
            <span class="text-muted">{{ row.year }}</span>
            <span>{{ row.text }}</span>
        </li>
    </ol>
</template>

<script setup lang="ts">
interface Props {
    rows: { year: string; text: string }[];
}

defineProps<Props>();
</script>
