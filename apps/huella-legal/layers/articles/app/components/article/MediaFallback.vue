<template>
    <div
        class="relative flex size-full items-center justify-center overflow-hidden"
        :class="ui.root"
        aria-hidden="true"
    >
        <span class="font-serif text-glyph leading-none select-none">§</span>
        <span
            v-if="label"
            class="absolute bottom-3 left-4 font-sans text-label font-semibold tracking-label uppercase"
            :class="ui.label"
            >{{ label }}</span
        >
    </div>
</template>

<script setup lang="ts">
import type { Tone } from "~/types/Tone";

interface Recipe {
    root: string;
    label: string;
}

interface Props {
    label?: string;
    tone?: Tone;
}

const props = withDefaults(defineProps<Props>(), {
    tone: "paper",
});

const TONES = {
    paper: { root: "bg-accented text-mark", label: "text-mark-strong" },
    slate: { root: "bg-elevated text-primary-600 surface-inverted", label: "text-muted" },
} as const satisfies Record<Tone, Recipe>;

const ui = computed<Recipe>(() => TONES[props.tone]);
</script>
