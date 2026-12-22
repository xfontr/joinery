<template>
    <header class="site-wrap pt-16 pb-10 sm:pt-24 sm:pb-14">
        <p v-if="eyebrow" class="mb-3.5 eyebrow">{{ eyebrow }}</p>
        <h1 class="max-w-headline text-title">{{ title }}</h1>
        <p v-if="$slots.default" class="mt-5.5 max-w-measure text-lead text-muted">
            <slot />
        </p>
    </header>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    eyebrow?: string;
}

defineProps<Props>();
</script>
