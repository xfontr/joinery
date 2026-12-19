<template>
    <div class="grid gap-3 sm:grid-cols-2">
        <UCard
            v-if="previous"
            :as="NuxtLink"
            :to="previous.to"
            variant="link"
            :ui="{ body: 'flex items-center gap-2 p-3 sm:p-3' }"
        >
            <UIcon name="i-lucide-arrow-left" class="size-4 text-dimmed" />
            <div class="min-w-0">
                <div class="text-xs text-dimmed">{{ before }}</div>
                <div class="truncate text-sm">{{ previous.title }}</div>
            </div>
        </UCard>

        <UCard
            v-if="next"
            :as="NuxtLink"
            :to="next.to"
            variant="link"
            class="sm:col-start-2"
            :ui="{ body: 'flex items-center justify-end gap-2 p-3 sm:p-3' }"
        >
            <div class="min-w-0 text-right">
                <div class="text-xs text-dimmed">{{ after }}</div>
                <div class="truncate text-sm">{{ next.title }}</div>
            </div>
            <UIcon name="i-lucide-arrow-right" class="size-4 text-dimmed" />
        </UCard>
    </div>
</template>

<script setup lang="ts">
import type { Neighbour } from "~/types/Neighbour";

interface Props {
    previous: Neighbour | null;
    next: Neighbour | null;
    /** The label over the previous link, such as "Previous". */
    before: string;
    after: string;
}

const { previous, next, before, after } = defineProps<Props>();

const NuxtLink = resolveComponent("NuxtLink");
</script>
