<template>
    <aside class="font-sans max-lg:hidden">
        <div
            class="sticky top-sticky grid max-h-[calc(100dvh-var(--spacing-sticky)-1rem)] gap-6 overflow-y-auto pr-2 pb-6"
        >
            <h2 class="text-meta font-semibold text-muted">{{ $t("directory.books") }}</h2>
            <section v-for="group in shelves" :key="group.field">
                <h3 class="mb-1 font-serif text-entry font-medium text-highlighted">
                    {{ group.label }}
                </h3>
                <ul>
                    <li v-for="book in group.books" :key="book.slug">
                        <button
                            type="button"
                            class="grid min-h-12 w-full grid-cols-[1.75rem_1fr_auto] items-center gap-3 border-b border-default py-1.5 text-left"
                            :class="
                                book.on ? 'text-primary' : 'text-highlighted hover:text-primary'
                            "
                            :aria-pressed="book.on"
                            @click="emit('pick', book.on ? undefined : book.slug)"
                        >
                            <CatalogPicture
                                v-if="book.cover"
                                :picture="book.cover"
                                :sizes="COVER_FRAME"
                                decorative
                                class="max-h-9 w-7 object-contain object-bottom"
                            />
                            <span v-else />
                            <span
                                class="font-serif text-caption"
                                :class="book.on && 'font-semibold'"
                            >
                                {{ book.title }}
                            </span>
                            <span class="text-meta text-muted tabular-nums">{{ book.count }}</span>
                        </button>
                    </li>
                </ul>
            </section>
        </div>
    </aside>

    <UFormField
        :label="$t('directory.books')"
        class="min-w-0 font-sans lg:hidden"
        :ui="{ label: 'text-meta font-semibold text-muted' }"
    >
        <USelect
            :model-value="selected ?? ALL"
            :items
            size="xl"
            class="h-12 w-full min-w-0 bg-elevated text-body ring-(length:--rule-width) ring-accented"
            @update:model-value="(slug) => emit('pick', slug === ALL ? undefined : slug)"
        />
    </UFormField>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { BookField } from "#layers/catalog/shared/types/BookField";
import type { DirectoryBook } from "~/types/DirectoryBook";

interface Props {
    shelves: {
        field: BookField;
        label: string;
        books: (DirectoryBook & { count: number; on: boolean })[];
    }[];
    selected?: string;
}

const { shelves } = defineProps<Props>();

const emit = defineEmits<{ pick: [slug: string | undefined] }>();

const { t } = useI18n();

// A select item can't hold an empty value, so "every book" needs one of its own
const ALL = "*";

const items = computed(() => [
    [{ label: t("directory.allBooks"), value: ALL }],
    ...shelves.map((group) => [
        { type: "label" as const, label: group.label },
        ...group.books.map((book) => ({
            label: `${book.title} (${book.count})`,
            value: book.slug,
        })),
    ]),
]);
</script>
