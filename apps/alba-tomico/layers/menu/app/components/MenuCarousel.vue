<template>
    <div>
        <GenresPhoto v-if="photo" :photo :sizes="CAROUSEL_SIZES" class="w-37.5" />
    </div>
</template>

<script setup lang="ts">
import { useIntervalFn, usePreferredReducedMotion } from "@vueuse/core";
import type { Photo } from "#layers/genres/shared/types/Photo";

interface Props {
    photos?: Photo[];
}

const { photos = [] } = defineProps<Props>();

// The old site advanced every tenth 60 Hz frame
const PHOTO_MS = 1000 / 6;

const loaded = useLoadedPhotos(() => photos, CAROUSEL_SIZES);
const ready = computed(() => photos.filter(({ src }) => loaded.value.has(src)));

const step = ref(0);

const photo = computed(() => ready.value[step.value % ready.value.length]);

const motion = usePreferredReducedMotion();

useIntervalFn(() => {
    if (motion.value !== "reduce") step.value++;
}, PHOTO_MS);
</script>
