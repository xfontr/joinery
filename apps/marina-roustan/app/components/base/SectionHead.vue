<template>
    <div class="mb-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2 class="text-section">{{ title }}</h2>
        <BaseMore :to class="mt-0.5 mb-[-0.475rem]">{{ more }}</BaseMore>
    </div>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    /** Where the section's "see more" link goes. */
    to: string;
    more: string;
}

defineProps<Props>();
</script>
