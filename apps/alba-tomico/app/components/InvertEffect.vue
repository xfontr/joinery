<template>
    <div class="pointer-events-none fixed inset-0 z-xxl h-screen w-screen">
        <div
            data-lens
            class="absolute inset-0 backdrop-invert transition-[clip-path] duration-600 ease-pan motion-reduce:transition-none"
            :style="{ clipPath: `circle(${radius}px at ${iris.x}px ${iris.y}px)` }"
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
</template>

<script setup lang="ts">
const inverted = useState("inverted", () => false);

useHead({ bodyAttrs: { "data-theme": () => (inverted.value ? "invert" : "default") } });

const toggle = useTemplateRef("toggle");
const iris = ref({ x: 0, y: 0, reach: 0 });

// The inverted circle grows out of the toggle until it reaches the screen's farthest corner
const aim = () => {
    if (!toggle.value) return;

    const { left, top, width, height } = toggle.value.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;

    iris.value = {
        x,
        y,
        reach: Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)),
    };
};

const radius = computed(() => (inverted.value ? iris.value.reach : 0));

onMounted(() => {
    aim();
    addEventListener("resize", aim);
});

onBeforeUnmount(() => removeEventListener("resize", aim));
</script>
