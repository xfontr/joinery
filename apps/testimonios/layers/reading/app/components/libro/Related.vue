<template>
    <section class="site-wrap pt-16">
        <div class="mb-6 flex items-baseline justify-between gap-4 border-b border-default pb-3">
            <h2 class="font-serif text-shelf">
                {{
                    field
                        ? $t("libro.related", { field: $t(`fields.${field}`) })
                        : $t("libro.relatedOther")
                }}
            </h2>
            <ULink
                :to="{ name: 'libros', query: field ? { ambito: field } : {} }"
                class="inline-flex min-h-11 items-center font-sans text-control underline underline-offset-3 hover:text-primary"
            >
                {{ $t("libro.seeAll") }}
            </ULink>
        </div>
        <ul class="grid grid-cols-3 gap-6 sm:grid-cols-4 lg:grid-cols-6">
            <li v-for="book in books" :key="book.slug">
                <ULink raw :to="book.to" class="group block">
                    <span class="flex aspect-3/4 items-end justify-center">
                        <CatalogPicture
                            v-if="book.cover"
                            :picture="book.cover"
                            :sizes="COVER_FRAME"
                            decorative
                            class="max-h-full w-auto drop-shadow-[0_10px_12px_rgb(0_0_0/30%)]"
                        />
                    </span>
                    <span
                        class="mt-2 block font-serif text-caption text-highlighted group-hover:text-primary"
                    >
                        {{ book.title }}
                    </span>
                </ULink>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { BookField } from "#layers/catalog/shared/types/BookField";
import type { DirectoryBook } from "~/types/DirectoryBook";

interface Props {
    books: DirectoryBook[];
    field?: BookField;
}

defineProps<Props>();
</script>
