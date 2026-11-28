<template>
    <PhotoScatter v-if="scattered" :items>
        <h1 class="sr-only">{{ $t(`menu.${route.params.view}`) }}</h1>
    </PhotoScatter>

    <section
        v-else
        class="grid grid-cols-2 gap-s sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8"
    >
        <h1 class="sr-only">{{ $t(`menu.${route.params.view}`) }}</h1>
        <template v-if="view?.projects.length">
            <NuxtLink
                v-for="project in view.projects"
                :key="project.slug"
                :to="`/${view.name}/${project.slug}`"
                class="group relative aspect-3/4 overflow-hidden"
            >
                <img
                    :src="project.photos[0]?.src"
                    :alt="project.photos[0]?.alt"
                    class="size-full object-cover"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 flex items-center justify-center text-center text-default uppercase opacity-0 backdrop-blur-none transition group-hover:opacity-100 group-hover:backdrop-blur-sm"
                >
                    {{ project.title }}
                </span>
            </NuxtLink>
        </template>
        <div
            v-for="(photo, order) in view?.photos"
            v-else
            :key="photo.src"
            class="aspect-3/4"
            :class="zoomable && 'hover:z-m'"
        >
            <img
                :src="photo.src"
                :alt="photo.alt"
                :width="photo.width"
                :height="photo.height"
                :loading="order > 8 ? 'lazy' : 'eager'"
                class="size-full transition-transform duration-300"
                :class="zoomable ? 'object-contain hover:scale-140' : 'object-cover'"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
import type { ScatterItem } from "~/components/PhotoScatter.vue";

const VIEWS = ["work", "editorial", "travel", "still-life"];
const SCATTERED_VIEWS = ["editorial", "still-life"];

const route = useRoute("view");

if (!VIEWS.includes(String(route.params.view)))
    throw createError({ status: 404, fatal: import.meta.client });

const view = await useView(() => String(route.params.view));

const zoomable = computed(() => view.value?.name === "travel");
const scattered = computed(() => SCATTERED_VIEWS.includes(view.value?.name ?? ""));

const items = computed<ScatterItem[]>(() => {
    if (!view.value) return [];

    const { name, photos, projects } = view.value;

    if (!projects.length) return photos.map((photo) => ({ photo }));

    return projects.flatMap(({ slug, title, photos }) => {
        const photo = photos.find(({ featured }) => featured) ?? photos[0];

        return photo ? [{ photo, to: `/${name}/${slug}`, title }] : [];
    });
});
</script>
