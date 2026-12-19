<template>
    <ol>
        <li
            v-for="row in rows"
            :key="row.text"
            class="grid grid-cols-year-row gap-4 border-t border-default py-3"
        >
            <span class="font-semibold tabular-nums">{{ row.year }}</span>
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
