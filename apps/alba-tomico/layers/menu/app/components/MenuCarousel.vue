<template>
    <div>
        <img
            v-if="photo"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="w-37.5"
        />
    </div>
</template>

<script setup lang="ts">
import type { Photo } from "#layers/genres/shared/types/Photo";

interface Props {
    photos?: Photo[];
}

const { photos = [] } = defineProps<Props>();

const FRAMES_PER_PHOTO = 10;

const frame = ref(0);
let request = 0;

const photo = computed(() => photos[Math.floor(frame.value / FRAMES_PER_PHOTO)] ?? photos[0]);

const tick = () => {
    frame.value = (frame.value + 1) % (photos.length * FRAMES_PER_PHOTO);
    request = requestAnimationFrame(tick);
};

onMounted(() => {
    if (photos.length) request = requestAnimationFrame(tick);
});

onBeforeUnmount(() => cancelAnimationFrame(request));
</script>
