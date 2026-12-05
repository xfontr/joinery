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
type Variant = "solid" | "outline" | "light";

interface Props {
    to: string;
    variant?: Variant;
    /** Opens in a new tab, and says so to screen readers. */
    external?: boolean;
}

const { variant = "solid", external = false } = defineProps<Props>();

const VARIANTS = {
    solid: "bg-secondary py-[0.7rem] text-button text-inverted hover:bg-secondary/90",
    outline:
        "py-[0.7rem] text-button text-highlighted ring-[1.5px] ring-inverted ring-inset hover:bg-inverted/5",
    light: "bg-elevated py-[0.65rem] text-base/loose text-inverted hover:bg-elevated/90",
} as const satisfies Record<Variant, string>;
</script>
