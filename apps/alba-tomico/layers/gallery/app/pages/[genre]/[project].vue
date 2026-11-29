<template>
    <section
        data-gallery
        tabindex="0"
        :aria-label="project?.title"
        class="absolute top-0 left-0 flex min-h-screen w-full flex-col gap-s overflow-x-hidden wide:h-screen wide:flex-row wide:overflow-x-auto wide:overflow-y-hidden"
        @wheel="scrollSideways"
    >
        <h1 class="sr-only">{{ project?.title }}</h1>
        <img
            v-for="photo in project?.photos"
            :key="photo.src"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="wide:h-full wide:w-auto wide:shrink-0 wide:object-contain"
        />
    </section>
</template>

<script setup lang="ts">
const route = useRoute("genre-project");
const name = String(route.params.genre);

if (!isGenre(name)) throw createError({ status: 404, fatal: import.meta.client });

const genre = await useGenre(name);

const project = computed(() =>
    genre.value.projects.find(({ slug }) => slug === route.params.project),
);

if (!project.value) throw createError({ status: 404, fatal: import.meta.client });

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
