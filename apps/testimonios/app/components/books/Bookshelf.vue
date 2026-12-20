<template>
    <section class="mb-16 last:mb-0">
        <div class="mb-7 flex items-baseline justify-between gap-4 border-b border-default pb-3">
            <h3 class="text-shelf">{{ title }}</h3>
            <span v-if="note" class="font-sans text-meta text-muted">{{ note }}</span>
        </div>
        <ul class="grid gap-x-4.5 gap-y-8" :class="COLUMNS[shape]">
            <li v-for="book in books" :key="book.to ?? book.title" class="min-w-0">
                <component
                    :is="book.to ? ULink : 'div'"
                    v-bind="book.to ? { to: book.to, raw: true } : {}"
                    class="group block"
                >
                    <div
                        class="flex items-end justify-center"
                        :class="shape === 'square' ? 'aspect-square' : 'aspect-3/4'"
                    >
                        <CatalogPicture
                            :picture="book.cover"
                            :sizes="COVER_FRAME"
                            decorative
                            class="max-h-full w-auto drop-shadow-[0_14px_16px_rgb(0_0_0/55%)]"
                        />
                    </div>
                    <span
                        class="mt-3 block text-caption wrap-break-word text-highlighted"
                        :class="book.to && 'group-hover:underline'"
                    >
                        {{ book.title }}
                    </span>
                </component>
                <span v-if="book.year" class="font-sans text-meta text-muted">{{ book.year }}</span>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import { ULink } from "#components";
import type { Book } from "~/types/Book";

type Shape = "tall" | "square" | "novel";

interface Props {
    title: string;
    books: Book[];
    note?: string;
    /** Portrait volumes, square ones, or the narrower novels. */
    shape?: Shape;
}

const { shape = "tall" } = defineProps<Props>();

const COLUMNS = {
    tall: "grid-cols-3 sm:grid-cols-5 lg:grid-cols-9",
    square: "grid-cols-4 sm:grid-cols-6 lg:grid-cols-11",
    novel: "grid-cols-4 sm:grid-cols-6 lg:grid-cols-12",
} as const satisfies Record<Shape, string>;
</script>
