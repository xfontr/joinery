<template>
    <section
        data-dark="hero"
        :aria-label="$t('portada.label')"
        class="relative overflow-hidden max-lg:flex max-lg:flex-col-reverse"
    >
        <ul
            data-wall
            :data-near="near || undefined"
            class="grid origin-top-right grid-cols-10 gap-0.5 p-[3px] sm:grid-cols-15 lg:grid-cols-20 lg:duration-1400 lg:ease-[cubic-bezier(0.65,0,0.35,1)] lg:motion-safe:transition-transform"
            :class="near && 'lg:scale-200'"
        >
            <PortadaFaceTile
                v-for="(person, index) in field"
                :key="index"
                :person
                :steady="near"
                :lazy="!wide && index >= PHONE_FACES"
                :held="!released && !inCorner(index)"
                :class="
                    index >= TABLET_FACES
                        ? 'max-lg:hidden'
                        : index >= PHONE_FACES && 'max-sm:hidden'
                "
                @show="showTip(person, $event)"
                @hide="tip = undefined"
                @settled="settle(index)"
            />
        </ul>

        <div
            class="flex min-w-0 flex-col justify-center bg-default p-[clamp(1.375rem,2.4vw,2.75rem)] lg:absolute lg:bottom-[3px] lg:left-[3px] lg:z-3 lg:h-[calc(75%-4px)] lg:w-[calc(40%-4px)]"
        >
            <h1 class="mb-4.5 text-display font-normal">
                <slot name="title" />
            </h1>
            <p
                class="mb-6 max-w-measure-narrow text-toned [&_b]:font-semibold [&_b]:text-highlighted"
            >
                <slot />
            </p>
            <div class="flex flex-wrap gap-2.5">
                <slot name="actions" />
            </div>
        </div>

        <UButton
            color="neutral"
            :icon="near ? 'i-lucide-zoom-out' : 'i-lucide-zoom-in'"
            :aria-label="$t('portada.zoomIn')"
            :aria-pressed="near"
            class="absolute right-6 bottom-6 z-4 size-16 rounded-full shadow-lift motion-safe:transition-transform motion-safe:hover:scale-108 max-lg:hidden"
            :ui="{ leadingIcon: 'size-7' }"
            @click="zoom(!near)"
        />

        <div
            v-if="tip"
            aria-hidden="true"
            class="pointer-events-none fixed z-50 mt-8.5 max-w-65 -translate-x-1/2 bg-default px-2.75 py-2 font-sans"
            :style="{ left: `${tip.x}px`, top: `${tip.y}px` }"
        >
            <b class="block text-control font-semibold text-highlighted">{{ tip.name }}</b>
            <span v-if="tip.role" class="block text-meta text-muted">{{ tip.role }}</span>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    /** Best known first: the first ones fill the corner the close-up shows. */
    people: ProtagonistPortrait[];
    /** Opens on the close-up and pulls back to the whole wall once every face has loaded. */
    intro?: boolean;
}

const { people, intro } = defineProps<Props>();
const COLS = 20;
const ROWS = 8;
const ZOOM = 2;
// Ten rows at the tablet's 15 columns and twelve at the phone's 10, so no row is left half full
const TABLET_FACES = 150;
const PHONE_FACES = 120;
const INTRO_DELAY_MS = 1800;
// Tailwind's `lg`, the only width that zooms
const WIDE = "(min-width: 64rem)";

const field = computed(() => wallField(people, COLS, ROWS, ZOOM));
const inCorner = (index: number): boolean => inWallCorner(index, COLS, ROWS, ZOOM);
const chosen = ref<boolean>();
const near = computed(() => chosen.value ?? true);
const tip = ref<{ name: string; role?: string; x: number; y: number }>();
const wide = ref(false);
const released = ref(false);
const settled = new Set<number>();
let waited = false;

const zoom = (value: boolean): void => {
    chosen.value = value;
    tip.value = undefined;
};

const showTip = (person: ProtagonistPortrait, tile: HTMLElement): void => {
    const box = tile.getBoundingClientRect();

    tip.value = {
        name: person.name,
        role: person.role,
        x: box.left + box.width / 2,
        y: box.bottom,
    };
};

const pullBack = (): void => {
    const loaded = settled.size === field.value.length;

    if (intro && wide.value && waited && loaded && chosen.value === undefined) zoom(false);
};

const settle = (index: number): void => {
    settled.add(index);

    const corner = field.value.map((_, cell) => cell).filter(inCorner);

    if (corner.every((cell) => settled.has(cell))) released.value = true;
    pullBack();
};

let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
    wide.value = matchMedia(WIDE).matches;

    if (!wide.value) released.value = true;
    if (!intro) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    timer = setTimeout(
        () => {
            waited = true;
            pullBack();
        },
        still ? 0 : INTRO_DELAY_MS,
    );
});

onBeforeUnmount(() => clearTimeout(timer));
</script>
