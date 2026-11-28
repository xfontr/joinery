<template>
    <section
        class="flex min-h-screen flex-col gap-s sm:h-screen sm:flex-row sm:overflow-x-auto sm:overflow-y-hidden"
    >
        <h1 class="sr-only">{{ project?.title }}</h1>
        <img
            v-for="photo in project?.photos"
            :key="photo.src"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="sm:h-full sm:w-auto sm:shrink-0 sm:object-contain"
        />
    </section>
</template>

<script setup lang="ts">
definePageMeta({ layout: "canvas" });

const route = useRoute("view-project");

const view = await useView(() => String(route.params.view));

const project = computed(() =>
    view.value?.projects.find(({ slug }) => slug === route.params.project),
);

if (!project.value) throw createError({ status: 404, fatal: import.meta.client });
</script>
