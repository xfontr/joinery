<template>
    <!-- Beside the menu rather than in #__nuxt, which the open menu makes inert and stacks under it -->
    <Teleport to="#teleports">
        <div class="pointer-events-none fixed inset-0 z-xxl h-screen w-screen">
            <div
                data-lens
                class="absolute inset-0 backdrop-invert transition-[clip-path] duration-600 ease-pan motion-reduce:transition-none"
                :style="{ clipPath }"
            />
            <!-- Its own view transition, so a page's pan leaves the toggle where it is -->
            <button
                ref="toggle"
                type="button"
                :aria-label="$t('invert.label')"
                :aria-pressed="inverted"
                class="pointer-events-auto absolute right-toggle bottom-m flex size-11 items-center justify-center text-l filter-[grayscale(1)_brightness(100)] [view-transition-name:invert-toggle]"
                @click="inverted = !inverted"
            >
                {{ $t("invert.toggle") }}
            </button>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import { useElementBounding, useWindowSize } from "@vueuse/core";

const inverted = useState("inverted", () => false);

useHead({ bodyAttrs: { "data-theme": () => (inverted.value ? "invert" : "default") } });

const toggle = useTemplateRef("toggle");
const { left, top, width, height } = useElementBounding(toggle);
const screen = useWindowSize();

const iris = computed(() => {
    const x = left.value + width.value / 2;
    const y = top.value + height.value / 2;
    const reach = Math.hypot(
        Math.max(x, screen.width.value - x),
        Math.max(y, screen.height.value - y),
    );

    return { x, y, reach };
});

const clipPath = computed(() => {
    const { x, y, reach } = iris.value;

    return `circle(${inverted.value ? reach : 0}px at ${x}px ${y}px)`;
});
</script>
