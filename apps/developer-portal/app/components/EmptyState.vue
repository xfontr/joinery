<template>
    <div v-if="icon" class="p-12 text-center">
        <UIcon :name="icon" class="mx-auto mb-2 size-8 text-dimmed" />
        <p class="text-sm text-muted"><slot /></p>
        <p v-if="$slots.hint" class="mt-1 text-xs text-dimmed"><slot name="hint" /></p>
    </div>
    <p v-else class="px-4 py-8 text-center text-sm text-muted"><slot /></p>
</template>

<script setup lang="ts">
interface Props {
    /** Set for a whole page with nothing on it; a panel's empty line has none. */
    icon?: string;
}

const { icon } = defineProps<Props>();
</script>
