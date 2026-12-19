<template>
    <NuxtImg
        :src="photo.src"
        :alt="decorative ? '' : photo.alt || $t('photo.alt')"
        :width="photo.width"
        :height="photo.height"
        :sizes
        :modifiers="{ sourceWidth: photo.width }"
        :style="backdrop"
    />
</template>

<script setup lang="ts">
import type { Photo } from "#layers/genres/shared/types/Photo";

const { photo, placeholder = false, decorative = false } = defineProps<Props>();
// px wide; the browser's upscaling of something this small does the rest of the blur
const PLACEHOLDER_WIDTH = 24;
const PLACEHOLDER_BLUR = 6;

interface Props {
    photo: Photo;
    sizes: string;
    /** Paints a blurred thumbnail behind the photo until it loads. */
    placeholder?: boolean;
    /** An empty alt, for a photo whose link or caption already says what it is. */
    decorative?: boolean;
}

const $img = useImage();

// Not `NuxtImg`'s own `placeholder`, which holds back the srcset until the page hydrates
const backdrop = computed(() => {
    if (!placeholder) return undefined;

    const thumbnail = $img(photo.src, {
        width: PLACEHOLDER_WIDTH,
        height: Math.round((PLACEHOLDER_WIDTH * photo.height) / photo.width),
        blur: PLACEHOLDER_BLUR,
    });

    return {
        backgroundImage: `url("${thumbnail}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
    };
});
</script>
