<template>
    <section
        class="portada alejar"
        aria-label="Algunos de nuestros protagonistas"
        :style="{ height }"
    >
        <div ref="wall" class="field" :class="{ near }">
            <FaceTile v-for="person in field" :key="person.img" :person mini :steady="near" />
        </div>
        <div class="hero-card">
            <slot />
            <div class="note">
                <p v-if="near">
                    Le mostramos unos pocos, grandes, para que los reconozca. Son
                    <b>{{ pool.length }}</b> en nuestros archivos.
                </p>
                <p v-else>
                    <b>{{ field.length }}</b> protagonistas a la vez. Y no son ni el 2 % de los
                    10.000. Pase el ratón por cualquiera, o acérquese con la lupa.
                </p>
            </div>
        </div>
        <button
            class="zoom-button"
            type="button"
            :aria-label="near ? `Ver ${field.length} a la vez` : 'Acercar'"
            :title="near ? `Ver ${field.length} a la vez` : 'Acercar'"
            @click="near = !near"
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="M15.5 15.5 21 21M7.5 10.5h6" />
                <path v-if="!near" d="M10.5 7.5v6" />
            </svg>
        </button>
        <HeroTip />
    </section>
</template>

<script setup lang="ts">
import FaceTile from "./FaceTile.vue";
import HeroTip from "./HeroTip.vue";
import { pool, reducedMotion, tip, wallField } from "./pool";

interface Props {
    /** Opens on the whole wall and glides in to the big faces once, on its own. */
    intro?: boolean;
}

const props = defineProps<Props>();

const COLS = 20;
const ZOOM = 2;

const field = wallField(COLS, 8, ZOOM);
const chosen = ref<boolean>();
const near = computed({
    get: () => chosen.value ?? !props.intro,
    set: (value) => {
        chosen.value = value;
        tip.value = undefined;
    },
});

const wall = useTemplateRef("wall");
const height = ref<string>();

/** The hero is exactly as tall as the whole wall, so the 2× close-up ends on a row's edge. */
const fit = (): void => {
    height.value =
        matchMedia("(width > 1024px)").matches && wall.value
            ? `${wall.value.offsetHeight}px`
            : undefined;
};

onBeforeUnmount(() => removeEventListener("resize", fit));

onMounted(() => {
    fit();
    addEventListener("resize", fit);
    if (props.intro) setTimeout(() => (near.value = true), reducedMotion() ? 0 : 1800);
});
</script>

<style scoped>
.field {
    display: grid;
    grid-template-columns: repeat(20, minmax(0, 1fr));
    gap: 2px;
    padding: 3px;
    transform-origin: 100% 0;
    transition: transform 1.4s cubic-bezier(0.65, 0, 0.35, 1);
}

.field.near {
    transform: scale(2);
}

.note p {
    margin: 0 0 14px;
}

.zoom-button {
    position: absolute;
    right: 24px;
    bottom: 24px;
    z-index: 4;
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    color: var(--ink);
    background: var(--paper);
    border: 0;
    border-radius: 50%;
    box-shadow: 0 8px 24px rgb(0 0 0 / 45%);
    transition:
        transform 0.2s ease,
        background 0.2s ease;
}

.zoom-button:hover {
    color: #fff;
    background: var(--red);
    transform: scale(1.08);
}

.zoom-button svg {
    width: 28px;
    height: 28px;
    fill: none;
    stroke: currentcolor;
    stroke-width: 2;
    stroke-linecap: round;
}

@media (prefers-reduced-motion: reduce) {
    .field {
        transition: none;
    }
}

@media (width <= 1024px) {
    .alejar {
        display: flex;
        flex-direction: column-reverse;
        height: auto;
    }

    .field,
    .field.near {
        grid-template-columns: repeat(15, minmax(0, 1fr));
        transform: none;
    }

    .face:nth-of-type(n + 181) {
        display: none;
    }

    .zoom-button {
        display: none;
    }
}

@media (width <= 640px) {
    .field,
    .field.near {
        grid-template-columns: repeat(10, minmax(0, 1fr));
    }

    .face:nth-of-type(n + 121) {
        display: none;
    }
}
</style>
