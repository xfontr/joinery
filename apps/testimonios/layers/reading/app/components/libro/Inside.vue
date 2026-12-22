<template>
    <section id="dentro" class="site-wrap scroll-mt-20 pt-10">
        <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 class="font-serif text-shelf">{{ $t("libro.inside") }}</h2>
            <UInput
                v-if="!few"
                v-model="query"
                type="search"
                icon="i-lucide-search"
                size="xl"
                :placeholder="$t('libro.search')"
                :aria-label="$t('libro.search')"
                class="w-full sm:w-72"
                :ui="{ base: 'bg-elevated ring-[1.5px]' }"
            />
        </div>
        <PeopleFaceRow v-if="faces.length" :people="faces" class="mb-10" />
        <PeopleNameList v-if="listed.length" :people="listed" wide />
        <p v-if="!shown.length" class="text-lead">{{ $t("libro.none", { query }) }}</p>
    </section>
</template>

<script setup lang="ts">
import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { IndexEntry } from "~/types/IndexEntry";

const props = defineProps<Props>();
// Up to this many, everyone with a portrait gets a face; past it, six faces lead the whole list
const FEW = 12;
const FACES = 6;

type Person = IndexEntry & { to: string; portrait?: Picture; featured?: number };

interface Props {
    people: Person[];
}

const query = ref("");

const few = computed(() => props.people.length <= FEW);

const byFame = (a: Person, b: Person): number =>
    (a.featured ?? Infinity) - (b.featured ?? Infinity);

const faces = computed(() => {
    if (query.value.trim()) return [];

    const portrayed = props.people
        .flatMap((person) => (person.portrait ? [{ ...person, portrait: person.portrait }] : []))
        .sort(byFame);

    return few.value ? portrayed : portrayed.slice(0, FACES);
});

const shown = computed(() => {
    const term = normalizeText(query.value.trim());

    return term
        ? props.people.filter(({ name, role }) =>
              normalizeText(`${name} ${role ?? ""}`).includes(term),
          )
        : props.people;
});

const listed = computed(() =>
    few.value && !query.value.trim()
        ? shown.value.filter(({ portrait }) => !portrait)
        : shown.value,
);
</script>
