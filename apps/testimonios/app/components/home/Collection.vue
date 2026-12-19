<template>
    <section id="libros" data-dark class="scroll-mt-20 py-16 sm:py-24">
        <div class="site-wrap">
            <BaseSectionHead
                :eyebrow="$t('home.collection.eyebrow')"
                :title="$t('home.collection.title')"
                class="mb-14"
            />
            <BooksLatestBook
                v-if="latest"
                :book="latest"
                :number="latest.number"
                :eyebrow="$t('home.collection.latest')"
            >
                {{ latest.description }}
                <template #actions>
                    <UButton to="#contacto" size="xl">{{ $t("libro.order") }}</UButton>
                </template>
            </BooksLatestBook>
            <BooksBookshelf
                v-for="shelf in shelves"
                :key="shelf.shape"
                :title="shelf.title"
                :note="shelf.note"
                :books="shelf.books"
                :shape="shelf.shape"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
import type { CollectionBook } from "~/types/CollectionBook";

interface Props {
    /** The volumes in collection order, then the other titles. */
    books: CollectionBook[];
    latest?: CollectionBook;
}

const props = defineProps<Props>();

const { t } = useI18n();

const shelves = computed(() => {
    const th = props.books.filter(({ series }) => series === "TH");
    const pc = props.books.filter(({ series }) => series === "PC");
    const others = props.books.filter(({ series }) => !series);

    return [
        {
            shape: "tall",
            title: t("libro.series.TH"),
            note: t("home.collection.since", th.length),
            books: th,
        },
        {
            shape: "square",
            title: t("libro.series.PC"),
            note: t("home.collection.volumes", pc.length),
            books: pc,
        },
        {
            shape: "novel",
            title: t("libro.series.none"),
            note: t("home.collection.obra"),
            books: others,
        },
    ].filter(({ books }) => books.length) as {
        shape: "tall" | "square" | "novel";
        title: string;
        note: string;
        books: CollectionBook[];
    }[];
});
</script>
