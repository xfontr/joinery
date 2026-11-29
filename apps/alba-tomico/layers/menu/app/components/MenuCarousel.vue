<template>
    <div>
        <GenresPhoto v-if="photo" :photo :sizes="SIZES" class="w-37.5" />
    </div>
</template>

<script setup lang="ts">
import type { Photo } from "#layers/genres/shared/types/Photo";

interface Props {
    photos?: Photo[];
}

const { photos = [] } = defineProps<Props>();

const FRAMES_PER_PHOTO = 10;
const SIZES = "150px";

const loaded = useLoadedPhotos(() => photos, SIZES);
const ready = computed(() => photos.filter(({ src }) => loaded.value.has(src)));

const frame = ref(0);
let request = 0;

const photo = computed(
    () => ready.value[Math.floor(frame.value / FRAMES_PER_PHOTO) % ready.value.length],
);

const tick = () => {
    frame.value = (frame.value + 1) % (photos.length * FRAMES_PER_PHOTO);
    request = requestAnimationFrame(tick);
};

onMounted(() => {
    if (photos.length) request = requestAnimationFrame(tick);
});

onBeforeUnmount(() => cancelAnimationFrame(request));
</script>
