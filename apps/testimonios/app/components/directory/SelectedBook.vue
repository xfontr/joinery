<template>
    <div
        class="mt-6 grid grid-cols-[4rem_1fr] items-center gap-5 bg-muted p-4 sm:grid-cols-[4rem_1fr_auto]"
    >
        <CatalogPicture
            v-if="book.cover"
            :picture="book.cover"
            :sizes="COVER_FRAME"
            decorative
            class="max-h-20 w-16 object-contain object-bottom"
        />
        <span v-else />
        <div>
            <p class="font-sans text-meta text-muted">{{ book.label }}</p>
            <p class="font-serif text-subtitle text-highlighted">{{ book.title }}</p>
        </div>
        <UButton
            :to="book.to"
            color="neutral"
            size="xl"
            class="rounded-none max-sm:col-span-2 max-sm:justify-center"
        >
            {{ $t("directory.seeBook") }}
        </UButton>
    </div>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { DirectoryBook } from "~/types/DirectoryBook";

interface Props {
    book: DirectoryBook & { label: string };
}

defineProps<Props>();
</script>
