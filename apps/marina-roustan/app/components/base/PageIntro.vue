<template>
    <section class="bg-muted">
        <UContainer class="flex flex-col gap-5 py-16 md:py-24">
            <h1 class="text-4xl md:text-6xl">{{ title }}</h1>
            <p class="max-w-2xl text-lg md:text-xl">{{ lead }}</p>
        </UContainer>
    </section>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    lead: string;
}

defineProps<Props>();
</script>
