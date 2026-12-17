<template>
    <div>
        <div
            class="grid items-end gap-x-12 gap-y-4 border-b-2 border-accented pb-6 lg:grid-cols-[auto_1fr_auto]"
        >
            <h2 class="flex items-center gap-4 text-index">
                {{ $t("people.index.title") }}
                <UBadge
                    color="primary"
                    size="xl"
                    class="rounded-full px-3.5 font-sans font-semibold tracking-normal"
                >
                    {{ people.length }}
                </UBadge>
            </h2>
            <p class="max-w-[40ch] text-muted"><slot /></p>
            <UInput
                v-model="query"
                type="search"
                size="xl"
                :placeholder="$t('people.index.searchPlaceholder')"
                :aria-label="$t('people.index.search')"
                class="w-full lg:w-75"
                :ui="{ base: 'bg-elevated ring-[1.5px]' }"
            />
        </div>

        <nav :aria-label="$t('people.index.letters')" class="flex flex-wrap gap-1 py-4 font-sans">
            <a
                v-for="[letter] in groups"
                :key="letter"
                :href="`#${anchor(letter)}`"
                class="grid size-11 place-items-center border border-default font-semibold text-highlighted hover:bg-inverted hover:text-inverted"
                @click.prevent="jump(letter)"
            >
                {{ letter }}
            </a>
        </nav>

        <p role="status" class="sr-only">{{ $t("people.count", found.length) }}</p>

        <div
            v-if="groups.length"
            class="gap-12 pt-4 sm:columns-2 lg:columns-3"
            :class="clipped && 'mask-b-from-80%'"
        >
            <section
                v-for="[letter, list] in shown"
                :id="anchor(letter)"
                :key="letter"
                tabindex="-1"
                class="mb-6 scroll-mt-20 break-inside-avoid-column outline-none"
            >
                <h3 class="mb-2 text-letter font-medium text-primary">{{ letter }}</h3>
                <ul>
                    <li
                        v-for="person in list"
                        :key="person.image"
                        class="flex break-inside-avoid flex-col border-b border-default py-1.75"
                    >
                        <b class="text-entry font-semibold text-highlighted">{{ person.name }}</b>
                        <span class="font-sans text-caption text-muted">{{ person.role }}</span>
                    </li>
                </ul>
            </section>
        </div>
        <p v-else class="pt-4 text-standfirst">{{ $t("people.none", { query }) }}</p>

        <UButton v-if="clipped" color="neutral" size="lg" class="mt-6" @click="expand">
            {{ $t("people.index.more", { count: people.length }) }}
        </UButton>
    </div>
</template>

<script setup lang="ts">
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    people: ProtagonistPortrait[];
}

const props = defineProps<Props>();

// About a screen of names before the fade, whole letters only
const PREVIEW = 30;

const query = ref("");
const all = ref(false);

const found = computed(() => {
    const term = normalizeText(query.value.trim());
    const matches = term
        ? props.people.filter((person) =>
              normalizeText(`${person.name} ${person.role ?? ""}`).includes(term),
          )
        : props.people;

    return matches.toSorted((first, second) => first.name.localeCompare(second.name, "es"));
});

const groups = computed(() => groupByLetter(found.value, (person) => person.name));

const clipped = computed(() => !all.value && !query.value.trim() && found.value.length > PREVIEW);

const shown = computed(() => {
    if (!clipped.value) return groups.value;

    let count = 0;

    return groups.value.filter(([, list]) => {
        const keep = count < PREVIEW;
        count += list.length;
        return keep;
    });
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
