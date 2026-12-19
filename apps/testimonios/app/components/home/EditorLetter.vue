<template>
    <section class="pt-22 pb-18">
        <div class="site-wrap grid gap-14 lg:grid-cols-[3fr_9fr]">
            <div class="border-t-2 border-accented pt-3.5 font-sans text-caption text-muted">
                <p class="mb-3.5 eyebrow text-highlighted">{{ eyebrow }}</p>
                <slot name="side" />
            </div>
            <div :class="BODY">
                <slot />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
interface Props {
    eyebrow: string;
}

defineProps<Props>();

const BODY = [
    "gap-11 text-reading sm:columns-2 [&_b]:font-semibold [&_p+p]:mt-3.5",
    "[&>p:first-child]:first-letter:float-left [&>p:first-child]:first-letter:mt-2 [&>p:first-child]:first-letter:mr-2.5",
    "[&>p:first-child]:first-letter:text-drop-cap [&>p:first-child]:first-letter:font-medium [&>p:first-child]:first-letter:text-primary",
].join(" ");
</script>
