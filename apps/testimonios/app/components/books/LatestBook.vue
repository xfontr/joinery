<template>
    <article class="mb-20 grid items-center gap-16 lg:grid-cols-[6fr_5fr]">
        <div
            class="bg-[radial-gradient(60%_55%_at_50%_45%,var(--ui-bg-elevated)_0%,transparent_70%)] p-6"
        >
            <CatalogPicture
                :picture="book.cover"
                :sizes="COVER_FRAME"
                decorative
                class="mx-auto max-h-140 w-auto drop-shadow-[0_36px_46px_rgb(0_0_0/60%)]"
            />
        </div>
        <div>
            <p v-if="number" class="mb-5 text-numeral font-light tracking-numeral text-highlighted">
                <small class="mr-1.5 align-top text-numeral-mark text-primary">{{
                    $t("books.number")
                }}</small>{{ number }}
            </p>
            <p class="mb-3.5 eyebrow text-primary">{{ eyebrow }}</p>
            <h3 class="text-feature">{{ book.title }}</h3>
            <p v-if="subtitle" class="mt-1 mb-4.5 text-subtitle text-muted italic">
                {{ subtitle }}
            </p>
            <p class="mb-6.5 max-w-[46ch]"><slot /></p>
            <slot name="actions" />
        </div>
    </article>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { Book } from "~/types/Book";

interface Props {
    book: Book;
    /** The volume's number in the collection. */
    number?: number | string;
    eyebrow: string;
    subtitle?: string;
}

defineProps<Props>();
</script>
