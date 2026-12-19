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
                :lazy="index >= PHONE_FACES"
                :class="
                    index >= TABLET_FACES
                        ? 'max-lg:hidden'
                        : index >= PHONE_FACES && 'max-sm:hidden'
                "
                @show="showTip(person, $event)"
                @hide="tip = undefined"
            />
        </ul>

        <div
            class="flex min-w-0 flex-col justify-center bg-default p-[clamp(1.375rem,2.4vw,2.75rem)] lg:absolute lg:bottom-[3px] lg:left-[3px] lg:z-3 lg:h-[calc(75%-4px)] lg:w-[calc(40%-4px)]"
        >
            <p v-if="eyebrow" class="mb-3.5 eyebrow">{{ eyebrow }}</p>
            <h1 class="mb-4.5 text-display font-normal">
                <slot name="title" />
            </h1>
            <p class="mb-6 max-w-[42ch] text-toned [&_b]:font-semibold [&_b]:text-highlighted">
                <slot />
            </p>
            <div class="flex flex-wrap gap-2.5">
                <slot name="actions" />
            </div>
            <I18nT
                :keypath="near ? 'portada.near' : 'portada.far'"
                tag="p"
                scope="global"
                class="mt-7 border-t border-default pt-3.5 font-sans text-caption text-muted"
            >
                <template #total>
                    <b class="font-serif text-standfirst font-medium text-highlighted">
                        {{ total ?? people.length }}
                    </b>
                </template>
                <template #shown>
                    <b class="font-serif text-standfirst font-medium text-highlighted">
                        {{ field.length }}
                    </b>
                </template>
            </I18nT>
        </div>

        <UButton
            color="neutral"
            :icon="near ? 'i-lucide-zoom-out' : 'i-lucide-zoom-in'"
            :aria-label="$t('portada.zoomIn')"
            :aria-pressed="near"
            class="absolute right-6 bottom-6 z-4 size-16 rounded-full shadow-[0_8px_24px_rgb(0_0_0/45%)] motion-safe:transition-transform motion-safe:hover:scale-108 max-lg:hidden"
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
    eyebrow?: string;
    /** How many there are in all, when `people` is only the wall's share. */
    total?: number;
    /** Opens on the whole wall and glides in to the big faces once, on its own. */
    intro?: boolean;
}

const props = defineProps<Props>();
const COLS = 20;
const ROWS = 8;
const ZOOM = 2;
// Ten rows at the tablet's 15 columns and twelve at the phone's 10, so no row is left half full
const TABLET_FACES = 150;
const PHONE_FACES = 120;
const INTRO_DELAY_MS = 1800;

const field = computed(() => wallField(props.people, COLS, ROWS, ZOOM));
const chosen = ref<boolean>();
const near = computed(() => chosen.value ?? !props.intro);
const tip = ref<{ name: string; role?: string; x: number; y: number }>();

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

let timer: ReturnType<typeof setTimeout> | undefined;

onMounted(() => {
    if (!props.intro) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    timer = setTimeout(() => zoom(true), still ? 0 : INTRO_DELAY_MS);
});

onBeforeUnmount(() => clearTimeout(timer));
</script>
