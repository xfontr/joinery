<template>
    <UButton :to :target="external ? '_blank' : undefined" :variant="VARIANTS[variant]">
        <slot />
        <span v-if="external" class="sr-only">{{ $t("a11y.newTab") }}</span>
    </UButton>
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
    solid: "cta",
    outline: "ctaOutline",
    light: "ctaLight",
} as const satisfies Record<Variant, string>;
</script>
