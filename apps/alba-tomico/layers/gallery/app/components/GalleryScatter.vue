<template>
    <section ref="scatter" data-scatter class="relative" :style="styles.container">
        <slot />
        <template
            v-for="{ item, order, style, revealed, coverStyle } in boxes"
            :key="item.photo.src"
        >
            <NuxtLink
                v-if="item.to"
                :to="item.to"
                data-scatter-box
                :data-order="order"
                :style
                class="group absolute transform-[translateY(var(--drift,0))] transition-[translate] duration-300 ease-[ease] motion-reduce:transition-none"
                :class="revealed && '-translate-y-25'"
                @click="carried = item.to"
            >
                <GenresPhoto
                    :photo="item.photo"
                    :sizes="PHOTO_SIZES.scatter"
                    :style="coverStyle"
                    decorative
                    class="relative block size-full object-cover backface-hidden"
                />
                <span
                    class="absolute inset-0 transition-all duration-300 ease-[ease] group-hover:backdrop-blur-sm group-focus-visible:backdrop-blur-sm"
                />
                <span
                    data-theme="default"
                    class="absolute inset-0 z-s flex items-center justify-center text-default opacity-0 transition-all duration-300 ease-[ease] group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                    <span class="max-w-1/2 text-center uppercase">{{ item.title }}</span>
                </span>
            </NuxtLink>
            <div
                v-else
                data-scatter-box
                :style
                class="pointer-events-none absolute transform-[translateY(var(--drift,0))]"
            >
                <GenresPhoto
                    :photo="item.photo"
                    :sizes="PHOTO_SIZES.scatter"
                    :data-order="order"
                    class="absolute size-full object-cover transition-transform duration-350 ease-[cubic-bezier(0.075,0.82,0.165,1)] backface-hidden motion-reduce:transition-none"
                    :class="revealed && '-translate-y-25'"
                />
            </div>
        </template>
    </section>
</template>

<script setup lang="ts">
import type { ScatterItem, ScatterStyles } from "#layers/genres/shared/types/Scatter";

const { items, styles } = defineProps<Props>();

interface Props {
    items: ScatterItem[];
    styles: ScatterStyles;
}

const scatter = useTemplateRef("scatter");
const seen = useSeen(scatter);
const carried = useCarriedCover();

const boxes = computed(() =>
    items.map((item, order) => ({
        item,
        order,
        style: styles.boxes[order],
        revealed: seen.value.has(order),
        coverStyle: item.to ? carriedStyle(item.to, carried.value) : undefined,
    })),
);

useScatterDrift(scatter);
</script>

<style scoped>
@reference "../../../design/app/assets/main.css";

/* Same bands, in the same order, as SCATTER_BANDS in layers/genres/server/utils/scatterLayout.ts */
[data-scatter] {
    height: var(--scatter-height-0);

    @variant phone {
        height: var(--scatter-height-1);
    }

    @variant tablet {
        height: var(--scatter-height-2);
    }

    @variant laptop {
        height: var(--scatter-height-3);
    }

    @variant desktop {
        height: var(--scatter-height-4);
    }
}

[data-scatter-box] {
    top: var(--top-0);
    left: var(--left-0);
    width: var(--width-0);
    height: var(--height-0);

    @variant phone {
        top: var(--top-1);
        left: var(--left-1);
        width: var(--width-1);
        height: var(--height-1);
    }

    @variant tablet {
        top: var(--top-2);
        left: var(--left-2);
        width: var(--width-2);
        height: var(--height-2);
    }

    @variant laptop {
        top: var(--top-3);
        left: var(--left-3);
        width: var(--width-3);
        height: var(--height-3);
    }

    @variant desktop {
        top: var(--top-4);
        left: var(--left-4);
        width: var(--width-4);
        height: var(--height-4);
    }
}
</style>
