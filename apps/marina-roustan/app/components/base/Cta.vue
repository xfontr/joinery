<template>
    <ULink
        raw
        :to
        :target="external ? '_blank' : undefined"
        class="inline-flex min-h-11 items-center justify-center rounded-full px-6 font-semibold transition-colors"
        :class="VARIANTS[variant]"
    >
        <slot />
        <span v-if="external" class="sr-only">{{ $t("a11y.newTab") }}</span>
    </ULink>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

type Variant = "solid" | "outline" | "light";

interface Props {
    to: RouteLocationRaw;
    variant?: Variant;
    /** Opens in a new tab, and says so to screen readers. */
    external?: boolean;
}

const { variant = "solid", external = false } = defineProps<Props>();

const VARIANTS = {
    solid: "bg-secondary py-2.75 text-button text-inverted hover:bg-secondary/90",
    outline:
        "py-2.75 text-button text-highlighted ring-2 ring-inverted ring-inset hover:bg-inverted/5",
    light: "bg-elevated py-2.5 text-base/loose text-inverted hover:bg-elevated/90",
} as const satisfies Record<Variant, string>;
</script>
