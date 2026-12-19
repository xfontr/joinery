<template>
    <figure
        class="face"
        :class="{ mini, steady }"
        tabindex="0"
        @mouseenter="show"
        @focus="show"
        @mouseleave="hide"
        @blur="hide"
    >
        <img :src="person.img" alt="" />
        <figcaption v-if="!mini" class="nm">
            <b>{{ person.name }}</b>
            <span>{{ person.role }}</span>
        </figcaption>
    </figure>
</template>

<script setup lang="ts">
import type { Person } from "../fixtures";
import { tip } from "./pool";

interface Props {
    person: Person;
    /** Too small for a label over the face: grows on hover and names itself in a floating label. */
    mini?: boolean;
    /** Keeps its size on hover, for faces already shown large; the label still appears. */
    steady?: boolean;
}

const props = defineProps<Props>();

const show = (event: Event): void => {
    if (!props.mini) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    tip.value = {
        name: props.person.name,
        role: props.person.role,
        x: box.left + box.width / 2,
        y: box.bottom,
    };
};

const hide = (): void => {
    if (props.mini) tip.value = undefined;
};
</script>

<style scoped>
.face {
    position: relative;
    aspect-ratio: 4 / 5;
    margin: 0;
    overflow: hidden;
    cursor: pointer;
    background: #2a2725;
    outline: none;
}

img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 18%;
    filter: saturate(0.92) sepia(0.08);
    transition: transform 0.35s ease;
}

.face:not(.mini):hover img,
.face:not(.mini):focus img {
    transform: scale(1.04);
}

.nm {
    position: absolute;
    right: 0;
    bottom: 0;
    left: 0;
    padding: 48px 10px 10px;
    color: #fff;
    pointer-events: none;
    background: linear-gradient(rgb(0 0 0 / 0%), rgb(0 0 0 / 88%) 60%);
    opacity: 0;
    transform: translateY(6px);
    transition:
        opacity 0.2s ease,
        transform 0.2s ease;
}

.nm b,
.nm span {
    display: block;
}

.nm b {
    font: 600 16px/1.2 var(--sans);
}

.nm span {
    margin-top: 3px;
    font: 400 13px/1.3 var(--sans);
    color: #e2dbd1;
}

.face:hover .nm,
.face:focus .nm {
    opacity: 1;
    transform: none;
}

.mini {
    overflow: visible;
    transition: transform 0.18s ease;
}

.mini img {
    transition: none;
}

.mini:hover,
.mini:focus {
    z-index: 5;
    box-shadow: 0 8px 24px rgb(0 0 0 / 60%);
    transform: scale(2.2);
}

.mini.steady:hover,
.mini.steady:focus {
    box-shadow: inset 0 0 0 2px var(--warm);
    transform: none;
}
</style>
