<template>
    <section id="dentro" class="site-wrap pt-10">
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
                variant="search"
            />
        </div>
        <p v-if="!few" role="status" class="sr-only">{{ $t("people.count", shown.length) }}</p>
        <PeopleFaceRow v-if="faces.length" :people="faces" class="mb-10" />
        <PeopleNameList v-if="listed.length" :people="listed" wide />
        <p v-if="!shown.length" class="text-lead">{{ $t("libro.none", { query }) }}</p>
    </section>
</template>

<script setup lang="ts">
import type { Picture } from "#layers/catalog/shared/types/Picture";
import type { IndexEntry } from "~/types/IndexEntry";

type Person = IndexEntry & { to: string; portrait?: Picture; featured?: number };

interface Props {
    people: Person[];
}

const { people } = defineProps<Props>();

const hasPortrait = (person: Person): person is Person & { portrait: Picture } =>
    Boolean(person.portrait);

// Up to this many, everyone with a portrait gets a face; past it, six faces lead the whole list
const FEW = 12;
const FACES = 6;

const query = ref("");

const few = computed(() => people.length <= FEW);

const faces = computed(() => {
    if (query.value.trim()) return [];

    const portrayed = people.filter(hasPortrait).sort(byFeatured);

    return few.value ? portrayed : portrayed.slice(0, FACES);
});

const shown = usePeopleSearch(() => people, query);

const listed = computed(() =>
    few.value && !query.value.trim()
        ? shown.value.filter(({ portrait }) => !portrait)
        : shown.value,
);
</script>
