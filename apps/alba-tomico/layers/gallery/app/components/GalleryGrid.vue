<template>
    <section
        class="grid grid-cols-2 gap-s phone:grid-cols-3 tablet:grid-cols-4 laptop:grid-cols-6 desktop:grid-cols-8"
    >
        <slot />
        <div
            v-for="{ item, order } in cells"
            :key="order"
            class="aspect-3/4"
            :class="zoomable ? 'hover:z-m' : 'overflow-hidden'"
        >
            <NuxtLink
                v-if="item?.to"
                :to="item.to"
                class="group relative block focus-visible:-outline-offset-2"
            >
                <GenresPhoto
                    :photo="item.photo"
                    :sizes="PHOTO_SIZES.grid"
                    :loading="order > 8 ? 'lazy' : 'eager'"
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
import type { ScatterItem } from "#layers/genres/shared/types/Scatter";

interface Props {
    items: ScatterItem[];
    zoomable: boolean;
}

const { items, zoomable } = defineProps<Props>();

const cells = computed(() => gridSlots(items).map((item, order) => ({ item, order })));
</script>
