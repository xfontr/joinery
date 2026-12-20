<template>
    <NuxtImg
        :src="picture.src"
        :alt="decorative ? '' : picture.alt"
        :width="picture.width"
        :height="picture.height"
        :sizes
        densities="x2"
        format="webp"
        :loading="priority || eager ? undefined : 'lazy'"
        :fetchpriority="priority ? 'high' : undefined"
    />
</template>

<script setup lang="ts">
import type { Picture } from "#layers/catalog/shared/types/Picture";

const { decorative = false, priority = false, eager = false } = defineProps<Props>();

interface Props {
    picture: Picture;
    /** Every size the frame takes, as `NuxtImg` reads it: each one is a file per picture in the deploy. */
    sizes: string;
    /** An empty alt, for a picture whose link or caption already names who it shows. */
    decorative?: boolean;
    /** The picture at the top of a page: fetched first instead of lazily. */
    priority?: boolean;
    /** Fetched at once, without `priority`'s head start: one of many in the first screen. */
    eager?: boolean;
}
</script>
