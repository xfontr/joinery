<template>
    <GalleryScatter v-if="genre.scatter" :items :styles="genre.scatter">
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
    </GalleryScatter>

    <section
        v-else
        class="grid grid-cols-2 gap-s phone:grid-cols-3 tablet:grid-cols-4 laptop:grid-cols-6 desktop:grid-cols-8"
    >
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
        <div
            v-for="(slot, order) in slots"
            :key="order"
            class="aspect-3/4"
            :class="zoomable ? 'hover:z-m' : 'overflow-hidden'"
        >
            <NuxtLink
                v-if="slot && 'slug' in slot"
                :to="`/${genre.name}/${slot.slug}`"
                class="group relative block"
            >
                <img
                    :src="projectCover(slot)?.src"
                    :alt="projectCover(slot)?.alt"
                    :width="projectCover(slot)?.width"
                    :height="projectCover(slot)?.height"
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
const route = useRoute("genre");
const name = String(route.params.genre);

if (!isGenre(name)) throw createError({ status: 404, fatal: import.meta.client });

const genre = await useGenre(name);

const zoomable = computed(() => genre.value.name === "travel");

const items = computed(() => scatterItems(genre.value));

const slots = computed(() =>
    genre.value.projects.length ? gridSlots(genre.value.projects) : gridSlots(genre.value.photos),
);
</script>
