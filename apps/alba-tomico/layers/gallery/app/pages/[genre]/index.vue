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
            v-for="{ item, order, revealed, delay, coverStyle } in cells"
            :key="order"
            :data-order="order"
            class="aspect-3/4 transition-[opacity,translate] duration-500 ease-settle"
            :class="[
                zoomable ? 'hover:z-m' : 'overflow-hidden',
                !revealed && 'motion-safe:translate-y-6 motion-safe:opacity-0',
            ]"
            :style="{ transitionDelay: delay }"
        >
            <NuxtLink
                v-if="item?.to"
                :to="item.to"
                class="group relative block focus-visible:-outline-offset-2"
                @click="carried = item.to"
            >
                <GenresPhoto
                    :style="coverStyle"
                    :photo="item.photo"
                    :sizes="PHOTO_SIZES.grid"
                    decorative
                    class="w-full object-cover"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 flex items-center justify-center text-center text-default uppercase opacity-0 backdrop-blur-none transition group-hover:opacity-100 group-hover:backdrop-blur-sm group-focus-visible:opacity-100 group-focus-visible:backdrop-blur-sm"
                >
                    {{ item.title }}
                </span>
            </NuxtLink>
            <GenresPhoto
                v-else-if="item"
                :photo="item.photo"
                :sizes="PHOTO_SIZES.grid"
                :loading="order > 8 ? 'lazy' : 'eager'"
                class="size-full transition-transform duration-300"
                :class="zoomable ? 'object-contain hover:scale-140' : 'object-cover'"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
const { name, genre } = await useGenreRoute();

const STAGGER_MS = 40;

const seen = useSeen(useTemplateRef("grid"));
const carried = useCarriedCover();

const zoomable = computed(() => genre.value.name === "travel");

const items = computed(() => scatterItems(genre.value));
const { t } = useI18n();
const title = t(`menu.${name}`);

usePageSeo({
    title,
    description: t("meta.genre", { genre: title }),
    photo: items.value[0]?.photo,
});

const slots = computed(() => gridSlots(items.value));

const cells = computed(() =>
    slots.value.map((item, order) => ({
        item,
        order,
        revealed: seen.value.has(order),
        delay: `${(seen.value.get(order) ?? 0) * STAGGER_MS}ms`,
        coverStyle: item?.to ? carriedStyle(item.to, carried.value) : undefined,
    })),
);
</script>
