<template>
    <ULink raw :to="book.to" class="group block">
        <span class="flex aspect-[3/3.6] items-end justify-center bg-muted p-5">
            <CatalogPicture
                v-if="book.cover"
                :picture="book.cover"
                :sizes="COVER_FRAME"
                decorative
                class="max-h-full w-auto drop-shadow-cover-md transition-transform duration-300 motion-safe:group-hover:-translate-y-1"
            />
        </span>
        <span class="mt-3 block font-serif text-entry text-highlighted group-hover:text-primary">
            {{ book.title }}
        </span>
        <span v-if="label" class="mt-0.5 block font-sans text-meta text-muted">{{ label }}</span>
        <span v-if="names" class="mt-1.5 block font-serif text-caption text-toned">{{
            names
        }}</span>
    </ULink>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { ShelfBook } from "~/types/ShelfBook";

interface Props {
    book: ShelfBook;
}

const { book } = defineProps<Props>();

const { t, locale } = useI18n();
const bookLabel = useBookLabel();

// The shelf it sits on already names its series
const label = computed(() => bookLabel({ number: book.number }, book.people || undefined));

const names = computed(() => {
    const { names: list, people } = book;
    const rest = people - list.length;

    if (!list.length) return "";

    return rest
        ? t("shelf.withMore", { names: list.join(", "), count: rest })
        : t("shelf.with", {
              names: new Intl.ListFormat(locale.value, { type: "conjunction" }).format(list),
          });
});
</script>
