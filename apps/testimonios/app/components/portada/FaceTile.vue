<template>
    <li
        class="relative aspect-4/5 bg-accented"
        :class="steady ? STEADY : GROW"
        @mouseenter="emit('show', $event.currentTarget as HTMLElement)"
        @mouseleave="emit('hide')"
    >
        <CatalogPicture
            v-if="!held"
            :picture="{ ...person.portrait, alt }"
            :sizes="PORTRAIT_FRAME"
            :eager="!lazy"
            class="size-full object-cover object-[50%_18%] saturate-[0.92] sepia-[0.08]"
            @load="emit('settled')"
            @error="emit('settled')"
        />
    </li>
</template>

<script setup lang="ts">
import { PORTRAIT_FRAME } from "#layers/catalog/shared/constants";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    person: ProtagonistPortrait;
    /** Already shown large: rings on hover instead of growing. */
    steady?: boolean;
    /** Hidden at some widths, so it loads only where it shows. */
    lazy?: boolean;
    /** Left blank, its picture not fetched yet. */
    held?: boolean;
}

const { person } = defineProps<Props>();

const emit = defineEmits<{
    show: [tile: HTMLElement];
    hide: [];
    /** Its picture loaded or failed, so it no longer holds the wall up. */
    settled: [];
}>();

const alt = computed(() => (person.role ? `${person.name} · ${person.role}` : person.name));

const GROW =
    "hover:z-5 hover:shadow-[0_8px_24px_rgb(0_0_0/60%)] motion-safe:transition-transform motion-safe:duration-180 motion-safe:hover:scale-220";
const STEADY = "hover:z-5 hover:outline-2 hover:-outline-offset-2 hover:outline-primary";
</script>
