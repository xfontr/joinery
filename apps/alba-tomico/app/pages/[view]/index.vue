<template>
    <section
        class="grid grid-cols-2 gap-s phone:grid-cols-3 tablet:grid-cols-4 laptop:grid-cols-6 desktop:grid-cols-8"
    >
        <h1 class="sr-only">{{ $t(`menu.${route.params.view}`) }}</h1>
        <div
            v-for="(slot, order) in slots"
            :key="order"
            class="aspect-3/4"
            :class="zoomable ? 'hover:z-m' : 'overflow-hidden'"
        >
            <NuxtLink
                v-if="slot && 'slug' in slot"
                :to="`/${view?.name}/${slot.slug}`"
                class="group relative block"
            >
                <img
                    :src="cover(slot)?.src"
                    :alt="cover(slot)?.alt"
                    :width="cover(slot)?.width"
                    :height="cover(slot)?.height"
                    class="w-full object-cover"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 flex items-center justify-center text-center text-default uppercase opacity-0 backdrop-blur-none transition group-hover:opacity-100 group-hover:backdrop-blur-sm"
                >
                    {{ slot.title }}
                </span>
            </NuxtLink>
            <img
                v-else-if="slot"
                :src="slot.src"
                :alt="slot.alt"
                :width="slot.width"
                :height="slot.height"
                :loading="order > 8 ? 'lazy' : 'eager'"
                class="size-full transition-transform duration-300"
                :class="zoomable ? 'object-contain hover:scale-140' : 'object-cover'"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
import type { Project } from "#shared/types/Project";

const VIEWS = ["work", "editorial", "travel", "still-life"];

const route = useRoute("view");

if (!VIEWS.includes(String(route.params.view)))
    throw createError({ status: 404, fatal: import.meta.client });

const view = await useView(() => String(route.params.view));

const zoomable = computed(() => view.value?.name === "travel");

const slots = computed(() =>
    view.value?.projects.length
        ? gridSlots(view.value.projects)
        : gridSlots(view.value?.photos ?? []),
);

const cover = (project: Project) => project.photos.find(({ featured }) => featured);
</script>
