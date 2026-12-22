<template>
    <ul
        class="gap-x-10 sm:columns-2 lg:columns-3 [&_a]:block [&_a]:min-h-11 [&_a]:py-1.5 [&_a:hover_b]:text-primary [&_a:hover_b]:underline [&_a:hover_b]:underline-offset-3 [&_b]:font-serif [&_b]:text-entry [&_b]:font-normal [&_b]:text-highlighted [&_i]:block [&_i]:font-sans [&_i]:text-meta [&_i]:text-muted [&_i]:not-italic [&_li]:break-inside-avoid"
        :class="wide && 'xl:columns-4'"
    >
        <li v-for="person in people" :key="person.to">
            <ULink raw :to="person.to">
                <b>{{ person.name }}</b>
                <span v-if="person.featured !== undefined" aria-hidden="true" class="text-primary">
                    ·</span
                >
                <i v-if="person.role">{{ person.role }}</i>
            </ULink>
        </li>
    </ul>
</template>

<script setup lang="ts">
import type { IndexEntry } from "~/types/IndexEntry";

interface Props {
    people: (IndexEntry & { to: string; featured?: number })[];
    /** Four columns on a wide screen, where the list has the page's full width. */
    wide?: boolean;
}

defineProps<Props>();
</script>
