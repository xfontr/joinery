<template>
    <section class="bg-muted pt-12 pb-14 min-[56.25rem]:pt-18 min-[56.25rem]:pb-20">
        <div class="site-wrap">
            <h1 class="text-page">{{ title }}</h1>
            <p class="mt-4 max-w-xl text-lead">{{ lead }}</p>
            <slot />
        </div>
    </section>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    lead: string;
}

defineProps<Props>();
</script>
