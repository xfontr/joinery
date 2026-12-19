<template>
    <div class="gap-12 sm:columns-2 lg:columns-3">
        <section
            v-for="[heading, list] in groups"
            :id="anchor?.(heading)"
            :key="heading"
            :tabindex="anchor && -1"
            class="mb-6 scroll-mt-20 break-inside-avoid-column outline-none"
        >
            <h3
                class="mb-2 text-primary"
                :class="titled ? 'text-subtitle font-medium' : 'text-letter font-medium'"
            >
                {{ heading }}
            </h3>
            <ul>
                <li
                    v-for="person in list"
                    :key="person.to ?? person.name"
                    class="flex break-inside-avoid flex-col border-b border-default py-0.5"
                >
                    <ULink
                        v-if="person.to"
                        :to="person.to"
                        raw
                        class="flex min-h-11 items-center text-entry font-semibold text-highlighted hover:underline"
                    >
                        {{ person.name }}
                    </ULink>
                    <b
                        v-else
                        class="flex min-h-11 items-center text-entry font-semibold text-highlighted"
                        >{{ person.name }}</b
                    >
                    <span v-if="person.role" class="font-sans text-caption text-muted">
                        {{ person.role }}
                    </span>
                </li>
            </ul>
        </section>
    </div>
</template>

<script setup lang="ts">
import type { IndexEntry } from "~/types/IndexEntry";

interface Props {
    groups: [string, IndexEntry[]][];
    /** The id each group answers to, for a bar of links that jumps to it. */
    anchor?: (heading: string) => string;
    /** Headings are names, such as a volume's, rather than one letter. */
    titled?: boolean;
}

defineProps<Props>();
</script>
