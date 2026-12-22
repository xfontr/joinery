<template>
    <section class="site-wrap pt-16">
        <div
            class="mb-6 flex flex-wrap items-baseline justify-between gap-4 border-b border-default pb-3"
        >
            <h2 class="font-serif text-shelf">
                {{ $t("testimonio.alsoIn", { book: book.title }) }}
            </h2>
            <ULink
                :to="book.path"
                class="inline-flex min-h-11 items-center font-sans text-control underline underline-offset-3 hover:text-primary"
            >
                {{ $t("testimonio.seeBook") }}
            </ULink>
        </div>
        <PeopleNameList :people wide />
    </section>
</template>

<script setup lang="ts">
import type { TestimonioBook } from "#layers/catalog/shared/types/TestimonioBook";

interface Props {
    book: TestimonioBook;
}

const props = defineProps<Props>();

const people = computed(() =>
    props.book.peers.map(({ name, role, path }) => ({ name, role, to: path })),
);
</script>
