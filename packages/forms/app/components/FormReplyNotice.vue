<template>
    <UAlert
        v-if="until"
        color="secondary"
        variant="subtle"
        icon="i-lucide-clock"
        :title
        :description
    />
</template>

<script setup lang="ts">
import { useReplyPace } from "../composables/useReplyPace";

interface Props {
    title: string;
    description: string;
}

defineProps<Props>();

const until = useReplyPace();
</script>
