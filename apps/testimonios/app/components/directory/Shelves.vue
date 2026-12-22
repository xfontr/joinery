<template>
    <aside class="font-sans max-lg:hidden">
        <div class="sticky top-24 grid max-h-[calc(100dvh-7rem)] gap-6 overflow-y-auto pr-2 pb-6">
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

    <label class="grid min-w-0 gap-1 font-sans text-meta font-semibold text-muted lg:hidden">
        {{ $t("directory.books") }}
        <select
            class="h-12 w-full min-w-0 border-[1.5px] border-accented bg-elevated px-3 text-body font-normal text-highlighted"
            :value="selected ?? ''"
            @change="pick"
        >
            <option value="">{{ $t("directory.allBooks") }}</option>
            <optgroup v-for="group in shelves" :key="group.field" :label="group.label">
                <option v-for="book in group.books" :key="book.slug" :value="book.slug">
                    {{ book.title }} ({{ book.count }})
                </option>
            </optgroup>
        </select>
    </label>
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

defineProps<Props>();

const emit = defineEmits<{ pick: [slug: string | undefined] }>();

const pick = (event: Event): void => {
    emit("pick", (event.target as HTMLSelectElement).value || undefined);
};
</script>
