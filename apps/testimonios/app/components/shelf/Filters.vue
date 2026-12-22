<template>
    <div class="site-wrap grid gap-3 pt-6 font-sans">
        <div class="flex flex-wrap gap-2" role="group" :aria-label="$t('shelf.series')">
            <button
                v-for="option in seriesOptions"
                :key="option.label"
                type="button"
                class="inline-flex min-h-11 items-center gap-1.5 border-[1.5px] px-3.5 text-control font-medium"
                :class="option.on ? ON : OFF"
                :aria-pressed="option.on"
                @click="emit('series', option.value)"
            >
                {{ option.label }}
                <span class="text-meta opacity-70">{{ option.count }}</span>
            </button>
        </div>
        <div class="flex flex-wrap gap-2" role="group" :aria-label="$t('shelf.fields')">
            <button
                v-for="option in fieldOptions"
                :key="option.label"
                type="button"
                class="inline-flex min-h-11 items-center border-[1.5px] px-3.5 text-caption"
                :class="option.on ? ON : OFF"
                :aria-pressed="option.on"
                @click="emit('field', option.value)"
            >
                {{ option.label }}
            </button>
        </div>
    </div>
</template>

<script setup lang="ts">
import { BOOK_FIELDS, BOOK_SERIES } from "#layers/catalog/shared/constants";
import type { ShelfBook } from "~/types/ShelfBook";

const props = defineProps<Props>();
const emit = defineEmits<{ series: [value?: string]; field: [value?: string] }>();
const ON = "border-inverted bg-inverted text-inverted";
const OFF = "border-accented text-highlighted hover:bg-muted";

interface Props {
    books: ShelfBook[];
    series?: string;
    field?: string;
}

const { t } = useI18n();

const seriesOptions = computed(() => [
    { value: undefined, label: t("shelf.all"), count: props.books.length, on: !props.series },
    ...BOOK_SERIES.map((series) => ({
        value: series,
        label: t(`libro.series.${series}`),
        count: props.books.filter((book) => book.series === series).length,
        on: props.series === series,
    })),
]);

const fieldOptions = computed(() => [
    { value: undefined, label: t("shelf.allFields"), on: !props.field },
    ...BOOK_FIELDS.map((field) => ({
        value: field,
        label: t(`fields.${field}`),
        on: props.field === field,
    })),
]);
</script>
