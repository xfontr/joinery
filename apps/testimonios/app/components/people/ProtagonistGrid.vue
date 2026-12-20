<template>
    <div>
        <div
            class="mb-9 flex flex-wrap items-end justify-between gap-6 border-b border-accented pb-5"
        >
            <div class="max-w-205">
                <p v-if="eyebrow" class="mb-3.5 eyebrow">{{ eyebrow }}</p>
                <h2 class="text-section"><slot name="title" :count="found.length" /></h2>
            </div>
            <UInput
                v-model="query"
                type="search"
                size="lg"
                :placeholder="$t('people.searchPlaceholder')"
                :aria-label="$t('people.search')"
                class="w-full sm:w-80"
                :ui="{ base: 'bg-elevated ring-[1.5px]' }"
            />
        </div>

        <p role="status" class="sr-only">{{ $t("people.count", found.length) }}</p>

        <ul
            v-if="found.length"
            class="grid grid-cols-3 gap-x-3 gap-y-5.5 sm:grid-cols-[repeat(auto-fill,minmax(6rem,1fr))]"
        >
            <li v-for="person in found" :key="person.to ?? person.name" class="min-w-0">
                <component
                    :is="person.to ? ULink : 'div'"
                    v-bind="person.to ? { to: person.to, raw: true } : {}"
                    class="group block"
                >
                    <div class="aspect-4/5 overflow-hidden bg-accented">
                        <CatalogPicture
                            :picture="person.portrait"
                            :sizes="PORTRAIT_FRAME"
                            decorative
                            class="size-full object-cover object-[50%_20%] grayscale sepia-[0.2] transition-[filter,scale] duration-350 group-hover:filter-none motion-safe:group-hover:scale-106"
                        />
                    </div>
                    <span
                        class="mt-1.75 block text-meta font-semibold wrap-break-word text-highlighted"
                        :class="person.to && 'group-hover:underline'"
                    >
                        {{ person.name }}
                    </span>
                </component>
                <span v-if="person.role" class="block font-sans text-label text-muted">
                    {{ person.role }}
                </span>
            </li>
        </ul>
        <p v-else class="text-standfirst">{{ $t("people.none", { query }) }}</p>
    </div>
</template>

<script setup lang="ts">
import { PORTRAIT_FRAME } from "#layers/catalog/shared/constants";
import { ULink } from "#components";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    people: ProtagonistPortrait[];
    eyebrow?: string;
}

const props = defineProps<Props>();

const query = ref("");

const found = computed(() => {
    const term = normalizeText(query.value.trim());

    return term
        ? props.people.filter((person) =>
              normalizeText(`${person.name} ${person.role ?? ""}`).includes(term),
          )
        : props.people;
});
</script>
