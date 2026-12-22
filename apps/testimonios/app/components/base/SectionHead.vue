<template>
    <div class="max-w-205">
        <p v-if="eyebrow" class="mb-3.5 eyebrow">{{ eyebrow }}</p>
        <h2 class="text-section">{{ title }}</h2>
        <p v-if="$slots.default" class="mt-3.5 max-w-measure text-muted">
            <slot />
        </p>
    </div>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    eyebrow?: string;
}

defineProps<Props>();
</script>
