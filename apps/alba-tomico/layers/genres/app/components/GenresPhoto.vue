<template>
    <NuxtImg
        :src="photo.src"
        :alt="photo.alt || $t('photo.alt')"
        :width="photo.width"
        :height="photo.height"
        :sizes
    />
</template>

<script setup lang="ts">
import type { Photo } from "#layers/genres/shared/types/Photo";

interface Props {
    photo: Photo;
    sizes: string;
}

defineProps<Props>();
</script>
