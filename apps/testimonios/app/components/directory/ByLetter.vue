<template>
    <div>
        <nav
            :aria-label="$t('directory.letters')"
            class="sticky top-header z-5 mt-8 flex flex-wrap bg-default/95 py-2 font-sans backdrop-blur-sm"
        >
            <UButton
                v-for="group in groups"
                :key="group.letter"
                :to="{ query: route.query, hash: `#${group.id}` }"
                color="neutral"
                variant="link"
                square
                :label="group.letter"
                class="min-w-11 justify-center text-control font-semibold text-highlighted hover:text-primary"
            />
        </nav>
        <section
            v-for="group in groups"
            :id="group.id"
            :key="group.letter"
            class="scroll-mt-12 border-t border-default pt-4 pb-6 [contain-intrinsic-size:auto_400px] [content-visibility:auto]"
        >
            <h2 class="mb-2 font-serif text-shelf text-primary">{{ group.letter }}</h2>
            <PeopleNameList :people="group.people" />
        </section>
    </div>
</template>

<script setup lang="ts">
import type { DirectoryPerson } from "~/types/DirectoryPerson";

interface Props {
    /** Already A to Z. */
    people: DirectoryPerson[];
}

const { people } = defineProps<Props>();

// A bare hash would drop the search and the book filter from the URL
const route = useRoute();

const groups = computed(() =>
    groupByLetter(people, ({ name }) => name).map(([letter, people]) => ({
        letter,
        id: `letra-${letter.toLowerCase()}`,
        people,
    })),
);
</script>
