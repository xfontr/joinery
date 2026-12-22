<template>
    <figure class="self-end border-l-[3px] border-primary bg-muted px-7 py-6.5">
        <p
            class="mb-2.5 font-sans text-label font-semibold tracking-eyebrow text-primary uppercase"
        >
            {{ label }}
        </p>
        <blockquote class="text-quote">
            {{ parts.before }}<mark v-if="parts.mark" :class="MARK">{{ parts.mark }}</mark
            >{{ parts.after }}
        </blockquote>
        <BaseCite :name="quote.name" :role="quote.role" />
    </figure>
</template>

<script setup lang="ts">
import type { Quote } from "~/types/Quote";

interface Props {
    label: string;
    quote: Quote;
    /** A sentence of the quote to set in bold over a crimson wash. */
    highlight?: string;
}

const { quote, highlight } = defineProps<Props>();

const MARK =
    "bg-transparent font-semibold text-inherit shadow-[inset_0_-0.42em_0_color-mix(in_srgb,var(--ui-primary)_15%,transparent)]";

const parts = computed(() => {
    const { text } = quote;
    const start = highlight ? text.indexOf(highlight) : -1;

    if (start < 0 || !highlight) return { before: text, mark: "", after: "" };

    const end = start + highlight.length;

    return { before: text.slice(0, start), mark: highlight, after: text.slice(end) };
});
</script>
