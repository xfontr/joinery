<template>
    <section
        data-gallery
        tabindex="0"
        :aria-label="project.title"
        class="absolute top-0 left-0 flex min-h-screen w-full flex-col gap-s overflow-x-hidden wide:h-screen wide:flex-row wide:overflow-x-auto wide:overflow-y-hidden"
        @wheel="scrollSideways"
    >
        <h1 class="sr-only">{{ project.title }}</h1>
        <figure
            v-for="{ photo, style, sizes, priority, loading } in frames"
            :key="photo.src"
            class="relative w-full wide:h-full wide:w-auto wide:shrink-0"
            :style
        >
            <GenresPhoto
                :photo
                :sizes
                :fetchpriority="priority"
                :loading
                placeholder
                class="absolute inset-0 size-full object-cover"
            />
        </figure>
    </section>
</template>

<script setup lang="ts">
import type { Project } from "#layers/genres/shared/types/Project";

const { project } = defineProps<Props>();

interface Props {
    project: Project;
}

// Fills the first screen; the browser loads each later frame as the row nears it
const EAGER_FRAMES = 3;

const frames = computed(() =>
    project.photos.map((photo, order) => ({
        photo,
        sizes: filmstripSizes(photo),
        priority: order === 0 ? "high" : "low",
        loading: order < EAGER_FRAMES ? "eager" : "lazy",
        style: { aspectRatio: `${photo.width} / ${photo.height}` },
    })),
);

// The row hides its scrollbar, so a vertical wheel is the only way most mice can move it
const scrollSideways = (event: WheelEvent) => {
    const gallery = event.currentTarget as HTMLElement;
    const sideways = gallery.scrollWidth > gallery.clientWidth;

    if (!sideways || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

    event.preventDefault();
    gallery.scrollLeft += event.deltaY;
};
</script>

<style scoped>
[data-gallery] {
    scrollbar-width: none;
}

[data-gallery]::-webkit-scrollbar {
    display: none;
}
</style>
