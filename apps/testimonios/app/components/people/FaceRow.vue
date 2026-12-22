<template>
    <ul class="grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
        <li v-for="person in people" :key="person.to">
            <ULink raw :to="person.to" class="group block">
                <span class="block aspect-4/5 overflow-hidden bg-muted">
                    <CatalogPicture
                        :picture="person.portrait"
                        :sizes="PORTRAIT_FRAME"
                        decorative
                        class="size-full object-cover object-[50%_20%] grayscale sepia-[0.12] transition-[filter] duration-300 group-hover:filter-none"
                    />
                </span>
                <span
                    class="mt-2 block font-sans text-control font-semibold text-highlighted group-hover:text-primary"
                >
                    {{ person.name }}
                </span>
                <span v-if="person.role" class="block font-serif text-caption text-muted">
                    {{ person.role }}
                </span>
            </ULink>
        </li>
    </ul>
</template>

<script setup lang="ts">
import { PORTRAIT_FRAME } from "#layers/catalog/shared/constants";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    people: (ProtagonistPortrait & { to: string })[];
}

defineProps<Props>();
</script>
