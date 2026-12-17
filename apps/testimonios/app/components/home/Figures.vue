<template>
    <dl
        class="grid grid-cols-2 border-y border-t-accented border-b-default bg-muted sm:grid-cols-4"
    >
        <div
            v-for="figure in figures"
            :key="figure.label"
            class="flex flex-col-reverse border-default px-5.5 pt-7.5 pb-8 not-first:border-l max-sm:nth-3:border-l-0 max-sm:nth-[n+3]:border-t"
        >
            <dt class="font-sans text-caption text-muted">{{ figure.label }}</dt>
            <dd class="mb-2 text-figure tracking-figure text-highlighted">{{ figure.value }}</dd>
        </div>
    </dl>
</template>

<script setup lang="ts">
import type { Figure } from "~/types/Figure";

interface Props {
    figures: Figure[];
}

defineProps<Props>();
</script>
