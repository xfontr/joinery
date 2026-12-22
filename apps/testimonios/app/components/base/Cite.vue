<template>
    <figcaption
        class="mt-5 flex max-w-85 flex-col border-t pt-3 font-sans"
        :class="strong ? 'border-t-(length:--rule-width) border-accented' : 'border-default'"
    >
        <b class="text-control font-semibold text-highlighted">{{ name }}</b>
        <span class="text-meta text-muted">{{ role }}</span>
    </figcaption>
</template>

<script setup lang="ts">
interface Props {
    name: string;
    role: string;
    /** The heavier ink rule under the featured quote. */
    strong?: boolean;
}

defineProps<Props>();
</script>
