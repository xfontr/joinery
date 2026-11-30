<template>
    <GalleryScatter v-if="genre.scatter" :items :styles="genre.scatter">
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
    </GalleryScatter>

    <section
        v-else
        ref="grid"
        class="grid grid-cols-2 gap-s phone:grid-cols-3 tablet:grid-cols-4 laptop:grid-cols-6 desktop:grid-cols-8"
    >
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
        <div
            v-for="(slot, order) in slots"
            :key="order"
            :data-order="order"
            class="aspect-3/4 transition-[opacity,translate] duration-500 ease-settle"
            :class="[
                zoomable ? 'hover:z-m' : 'overflow-hidden',
                !seen.has(order) && 'motion-safe:translate-y-6 motion-safe:opacity-0',
            ]"
            :style="{ transitionDelay: `${(seen.get(order) ?? 0) * STAGGER_MS}ms` }"
        >
            <NuxtLink
                v-if="slot && 'slug' in slot"
                :to="`/${genre.name}/${slot.slug}`"
                class="group relative block"
                @click="carried = `/${genre.name}/${slot.slug}`"
            >
                <GenresPhoto
                    v-if="projectCover(slot)"
                    :style="carriedStyle(`/${genre.name}/${slot.slug}`, carried)"
                    :photo="projectCover(slot)!"
                    :sizes="PHOTO_SIZES.grid"
                    class="w-full object-cover"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 flex items-center justify-center text-center text-default uppercase opacity-0 backdrop-blur-none transition group-hover:opacity-100 group-hover:backdrop-blur-sm"
                >
                    {{ slot.title }}
                </span>
            </NuxtLink>
            <GenresPhoto
                v-else-if="slot"
                :photo="slot"
                :sizes="PHOTO_SIZES.grid"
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

// Covers arriving together fade up one after another, this far apart
const STAGGER_MS = 40;

const seen = useSeen(useTemplateRef("grid"));
const carried = useCarriedCover();

const zoomable = computed(() => genre.value.name === "travel");

const items = computed(() => scatterItems(genre.value));

const slots = computed(() =>
    genre.value.projects.length ? gridSlots(genre.value.projects) : gridSlots(genre.value.photos),
);
</script>
