<template>
    <div class="pb-16 sm:pb-24">
        <header class="site-wrap">
            <div class="border-b border-accented pt-14 pb-8">
                <h1 class="text-section">{{ $t("shelf.title") }}</h1>
                <p class="mt-3 max-w-[56ch] text-lead text-muted">{{ $t("shelf.intro") }}</p>
            </div>
        </header>

        <ShelfFilters
            :books="shelf ?? []"
            :series="state.serie"
            :field="state.ambito"
            @series="(serie) => set({ serie })"
            @field="(ambito) => set({ ambito })"
        />

        <ShelfGroups :groups />
    </div>
</template>

<script setup lang="ts">
import { BOOK_SERIES } from "#layers/catalog/shared/constants";

const { t } = useI18n();

const { data: shelf, error } = await useShelf();

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (error.value) {
    throw createError({
        status: error.value.statusCode,
        statusText: error.value.statusMessage,
        fatal: import.meta.client,
    });
}

const { state, set } = useQueryState(["serie", "ambito"] as const);

const groups = computed(() =>
    [...BOOK_SERIES, undefined]
        .filter((series) => !state.value.serie || state.value.serie === series)
        .map((series) => ({
            key: series ?? "none",
            title: t(`libro.series.${series ?? "none"}`),
            books: (shelf.value ?? []).filter(
                (book) =>
                    book.series === series &&
                    (!state.value.ambito || book.field === state.value.ambito),
            ),
        }))
        .filter((group) => group.books.length),
);

useSeoMeta({ title: () => t("shelf.title"), description: () => t("shelf.intro") });
</script>
