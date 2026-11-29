<template>
    <section
        data-gallery
        tabindex="0"
        :aria-label="project?.title"
        class="absolute top-0 left-0 flex min-h-screen w-full flex-col gap-s overflow-x-hidden min-[500px]:h-screen min-[500px]:flex-row min-[500px]:overflow-x-auto min-[500px]:overflow-y-hidden"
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
            class="min-[500px]:h-full min-[500px]:w-auto min-[500px]:shrink-0 min-[500px]:object-contain"
        />
    </section>
</template>

<script setup lang="ts">
const route = useRoute("view-project");

const view = await useView(() => String(route.params.view));

const project = computed(() =>
    view.value?.projects.find(({ slug }) => slug === route.params.project),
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
