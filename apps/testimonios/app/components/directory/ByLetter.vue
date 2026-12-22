<template>
    <div>
        <nav
            :aria-label="$t('directory.letters')"
            class="sticky top-16 z-5 mt-8 flex flex-wrap bg-default/95 py-2 font-sans backdrop-blur-sm"
        >
            <a
                v-for="group in groups"
                :key="group.letter"
                :href="`#${group.id}`"
                class="grid min-h-11 min-w-11 place-items-center text-control font-semibold text-highlighted hover:text-primary"
            >
                {{ group.letter }}
            </a>
        </nav>
        <section
            v-for="group in groups"
            :id="group.id"
            :key="group.letter"
            class="scroll-mt-32 border-t border-default pt-4 pb-6 [contain-intrinsic-size:auto_400px] [content-visibility:auto]"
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

const props = defineProps<Props>();

const groups = computed(() =>
    groupByLetter(props.people, ({ name }) => name).map(([letter, people]) => ({
        letter,
        id: `letra-${letter.toLowerCase()}`,
        people,
    })),
);
</script>
