<template>
    <section ref="scatter" data-scatter class="relative" :style="styles.container">
        <slot />
        <template v-for="(item, order) in items" :key="item.photo.src">
            <NuxtLink
                v-if="item.to"
                :to="item.to"
                data-scatter-box
                :data-order="order"
                :style="styles.boxes[order]"
                class="group absolute transition-all duration-300 ease-[ease]"
                :class="seen.has(order) && '-translate-y-25'"
            >
                <img
                    :src="item.photo.src"
                    :alt="item.photo.alt"
                    :width="item.photo.width"
                    :height="item.photo.height"
                    class="relative block size-full object-cover backface-hidden"
                />
                <span
                    class="absolute inset-0 transition-all duration-300 ease-[ease] group-hover:backdrop-blur-sm"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 z-s flex items-center justify-center text-default opacity-0 transition-all duration-300 ease-[ease] group-hover:opacity-100"
                >
                    <span class="max-w-1/2 text-center uppercase">{{ item.title }}</span>
                </span>
            </NuxtLink>
            <div
                v-else
                data-scatter-box
                :style="styles.boxes[order]"
                class="pointer-events-none absolute"
            >
                <img
                    :src="item.photo.src"
                    :alt="item.photo.alt"
                    :width="item.photo.width"
                    :height="item.photo.height"
                    :data-order="order"
                    class="absolute size-full object-cover transition-transform duration-350 ease-[cubic-bezier(0.075,0.82,0.165,1)] backface-hidden"
                    :class="seen.has(order) && '-translate-y-25'"
                />
            </div>
        </template>
    </section>
</template>

<script setup lang="ts">
import type { Photo } from "#shared/types/Photo";

const { items } = defineProps<Props>();
const SEED = 1;
const IN_VIEW_THRESHOLD = 0.2;

export interface ScatterItem {
    photo: Photo;
    to?: string;
    title?: string;
}

interface Props {
    items: ScatterItem[];
}

const styles = computed(() =>
    scatterStyles(
        items.map(({ photo }) => photo),
        SEED,
    ),
);

const seen = ref(new Set<number>());
const scatter = useTemplateRef("scatter");
let observer: IntersectionObserver | undefined;

onMounted(() => {
    if (!scatter.value) return;

    observer = new IntersectionObserver(
        (entries) => {
            for (const { target, intersectionRatio } of entries) {
                if (intersectionRatio > 0)
                    seen.value.add(Number((target as HTMLElement).dataset.order));
            }
        },
        { threshold: IN_VIEW_THRESHOLD },
    );

    for (const target of scatter.value.querySelectorAll("[data-order]")) observer.observe(target);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<style scoped>
/* Same bands, in the same order, as SCATTER_BANDS in app/utils/scatterLayout.ts */
[data-scatter] {
    aspect-ratio: var(--ratio-0);
}

[data-scatter-box] {
    top: var(--top-0);
    left: var(--left-0);
    width: var(--width-0);
    height: var(--height-0);
}

@media (min-width: 480px) {
    [data-scatter] {
        aspect-ratio: var(--ratio-1);
    }

    [data-scatter-box] {
        top: var(--top-1);
        left: var(--left-1);
        width: var(--width-1);
        height: var(--height-1);
    }
}

@media (min-width: 768px) {
    [data-scatter] {
        aspect-ratio: var(--ratio-2);
    }

    [data-scatter-box] {
        top: var(--top-2);
        left: var(--left-2);
        width: var(--width-2);
        height: var(--height-2);
    }
}

@media (min-width: 1024px) {
    [data-scatter] {
        aspect-ratio: var(--ratio-3);
    }

    [data-scatter-box] {
        top: var(--top-3);
        left: var(--left-3);
        width: var(--width-3);
        height: var(--height-3);
    }
}

@media (min-width: 1280px) {
    [data-scatter] {
        aspect-ratio: var(--ratio-4);
    }

    [data-scatter-box] {
        top: var(--top-4);
        left: var(--left-4);
        width: var(--width-4);
        height: var(--height-4);
    }
}
</style>
