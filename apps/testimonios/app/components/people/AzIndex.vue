<template>
    <div>
        <div
            class="grid items-end gap-x-12 gap-y-4 border-b-2 border-accented pb-6 lg:grid-cols-[1fr_auto]"
        >
            <h2 class="text-index">{{ $t("people.index.title") }}</h2>
            <form role="search" class="grid gap-2 font-sans" @submit.prevent="search">
                <label :for="inputId" class="text-control font-medium text-highlighted">
                    {{ $t("people.index.search") }}
                </label>
                <div class="flex gap-2">
                    <UInput
                        :id="inputId"
                        v-model="draft"
                        type="search"
                        size="xl"
                        :placeholder="$t('people.index.searchPlaceholder')"
                        class="w-full lg:w-75"
                        variant="search"
                    />
                    <UButton type="submit" color="neutral" size="xl" icon="i-lucide-search">
                        {{ $t("people.index.submit") }}
                    </UButton>
                </div>
            </form>
        </div>

        <nav :aria-label="$t('people.index.letters')" class="flex flex-wrap gap-1 py-4 font-sans">
            <UButton
                v-for="[letter] in groups"
                :key="letter"
                :to="`#${anchor(letter)}`"
                color="neutral"
                variant="outline"
                square
                :label="letter"
                class="size-11 justify-center text-body font-semibold text-highlighted ring-1 ring-default"
                @click.prevent="jump(letter)"
            />
        </nav>

        <p role="status" class="sr-only">{{ $t("people.count", found.length) }}</p>

        <PeopleIndexGroups
            v-if="groups.length"
            :groups="shown"
            :anchor
            class="pt-4"
            :class="clipped && 'mask-b-from-80%'"
        />
        <p v-else class="pt-4 text-standfirst">{{ $t("people.none", { query }) }}</p>

        <UButton v-if="clipped" color="neutral" size="lg" class="mt-6" @click="expand">
            {{ $t("people.index.more", { count: people.length }) }}
        </UButton>
    </div>
</template>

<script setup lang="ts">
import type { IndexEntry } from "~/types/IndexEntry";

interface Props {
    people: IndexEntry[];
}

const { people } = defineProps<Props>();

// About a screen of names before the fade, whole letters only
const PREVIEW = 30;

const inputId = useId();
const draft = ref("");
const query = ref("");
const all = ref(false);

const collator = new Intl.Collator("es");

const sorted = computed(() =>
    people.toSorted((first, second) => collator.compare(first.name, second.name)),
);

const found = usePeopleSearch(sorted, query);

const groups = computed(() => groupByLetter(found.value, (person) => person.name));

const clipped = computed(() => !all.value && !query.value.trim() && found.value.length > PREVIEW);

const shown = computed(() => {
    if (!clipped.value) return groups.value;

    const kept: typeof groups.value = [];
    let count = 0;

    for (const group of groups.value) {
        if (count >= PREVIEW) break;

        kept.push(group);
        count += group[1].length;
    }

    return kept;
});

const search = (): void => {
    query.value = draft.value;
};

// Emptying the field, or its clear button, brings the whole index back without a second press
watch(draft, (value) => {
    if (!value.trim()) query.value = "";
});

const anchor = (letter: string): string => `indice-${letter.toLowerCase()}`;

const sectionOf = async (letter: string): Promise<HTMLElement | null> => {
    all.value = true;
    await nextTick();

    return document.getElementById(anchor(letter));
};

const jump = async (letter: string): Promise<void> => {
    const section = await sectionOf(letter);

    section?.scrollIntoView();
    section?.focus({ preventScroll: true });
    history.replaceState(history.state, "", `#${anchor(letter)}`);
};

// The button goes away, so focus moves to the first letter it revealed
const expand = async (): Promise<void> => {
    const [letter] = groups.value[shown.value.length] ?? [];
    const section = await sectionOf(letter ?? "");

    section?.focus({ preventScroll: true });
};
</script>
