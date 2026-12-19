<template>
    <ULink
        raw
        :to
        class="flex min-h-11 w-fit items-center font-semibold text-highlighted hover:underline"
    >
        <span><slot /> <span aria-hidden="true">→</span></span>
    </ULink>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

interface Props {
    to: RouteLocationRaw;
}

defineProps<Props>();
</script>
