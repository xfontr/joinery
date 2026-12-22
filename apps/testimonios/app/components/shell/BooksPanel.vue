<template>
    <div class="grid grid-cols-[16rem_1fr] gap-10 p-8">
        <section>
            <h2 class="mb-3 text-meta font-semibold text-muted">{{ $t("menu.books.series") }}</h2>
            <ul v-if="menu">
                <li v-for="{ series, books } in menu.series" :key="series">
                    <ULink
                        raw
                        :to="{ name: 'libros', query: { serie: series } }"
                        class="group flex items-baseline justify-between gap-4 border-b border-default py-2.5"
                    >
                        <span
                            class="font-serif text-entry text-highlighted group-hover:text-primary"
                        >
                            {{ $t(`libro.series.${series}`) }}
                        </span>
                        <span class="text-meta text-muted tabular-nums">{{ books }}</span>
                    </ULink>
                </li>
            </ul>
            <UButton
                :to="{ name: 'libros' }"
                color="neutral"
                size="xl"
                block
                class="mt-6 rounded-none"
            >
                {{ $t("menu.books.all", { count: menu?.titles ?? "" }) }}
            </UButton>
        </section>

        <section v-if="menu?.latest.length">
            <h2 class="mb-3 text-meta font-semibold text-muted">{{ $t("menu.books.latest") }}</h2>
            <ul class="grid grid-cols-5 gap-5">
                <li v-for="book in menu.latest" :key="book.slug">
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
                            class="mt-2.5 block font-serif text-caption text-highlighted group-hover:text-primary"
                        >
                            {{ book.title }}
                        </span>
                        <span v-if="book.people" class="block text-meta text-muted">
                            {{ $t("shelf.people", book.people) }}
                        </span>
                    </ULink>
                </li>
            </ul>
        </section>
    </div>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { SiteMenu } from "~/types/SiteMenu";

interface Props {
    menu?: SiteMenu | null;
}

defineProps<Props>();
</script>
