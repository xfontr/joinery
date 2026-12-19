<template>
    <div class="grid items-start gap-18 lg:grid-cols-[4fr_8fr]">
        <BaseSectionHead :eyebrow :title class="lg:sticky lg:top-27.5">
            <slot />
        </BaseSectionHead>
        <ol class="border-t border-accented">
            <li
                v-for="letter in letters"
                :id="letter.id"
                :key="letter.id ?? letter.date + letter.name"
                class="grid scroll-mt-20 gap-x-6 gap-y-1 border-b border-default py-5.5 sm:grid-cols-[6.875rem_1fr]"
            >
                <time
                    :datetime="letter.date"
                    class="pt-1 font-sans text-meta font-semibold text-muted sm:row-span-3"
                >
                    {{ formatLetterDate(letter.date) }}
                </time>
                <b class="text-subtitle font-medium text-highlighted">{{ letter.name }}</b>
                <span class="font-sans text-meta text-muted">{{ letter.role }}</span>
                <q class="mt-1.5 text-quote italic">{{ letter.text }}</q>
            </li>
        </ol>
    </div>
</template>

<script setup lang="ts">
import type { ReceivedLetter } from "~/types/ReceivedLetter";

interface Props {
    title: string;
    letters: ReceivedLetter[];
    eyebrow?: string;
}

defineProps<Props>();
</script>
