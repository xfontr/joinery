<template>
    <div class="site-wrap grid gap-3 pt-6 font-sans">
        <div class="flex flex-wrap gap-2" role="group" :aria-label="$t('shelf.series')">
            <UButton
                v-for="option in seriesOptions"
                :key="option.label"
                color="neutral"
                :variant="option.on ? 'solid' : 'outline'"
                :aria-pressed="option.on"
                class="px-3.5 text-control"
                :class="option.on ? ON : OFF"
                @click="emit('series', option.value)"
            >
                {{ option.label }}
                <span class="text-meta opacity-70">{{ option.count }}</span>
            </UButton>
        </div>
        <div class="flex flex-wrap gap-2" role="group" :aria-label="$t('shelf.fields')">
            <UButton
                v-for="option in fieldOptions"
                :key="option.label"
                color="neutral"
                :variant="option.on ? 'solid' : 'outline'"
                :label="option.label"
                :aria-pressed="option.on"
                class="px-3.5 text-caption font-normal"
                :class="option.on ? ON : OFF"
                @click="emit('field', option.value)"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { BOOK_FIELDS, BOOK_SERIES } from "#layers/catalog/shared/constants";
import type { ShelfBook } from "~/types/ShelfBook";

interface Props {
    books: ShelfBook[];
    series?: string;
    field?: string;
}

const { books, series: activeSeries, field: activeField } = defineProps<Props>();
const emit = defineEmits<{ series: [value?: string]; field: [value?: string] }>();
// The lab keeps a chosen filter ink on hover and only tints an unchosen one
const ON = "hover:bg-inverted";
const OFF = "ring-accented text-highlighted hover:bg-muted hover:text-highlighted";

const { t } = useI18n();

const seriesOptions = computed(() => [
    { value: undefined, label: t("shelf.all"), count: books.length, on: !activeSeries },
    ...BOOK_SERIES.map((series) => ({
        value: series,
        label: t(`libro.series.${series}`),
        count: books.filter((book) => book.series === series).length,
        on: activeSeries === series,
    })),
]);

const fieldOptions = computed(() => [
    { value: undefined, label: t("shelf.allFields"), on: !activeField },
    ...BOOK_FIELDS.map((field) => ({
        value: field,
        label: t(`fields.${field}`),
        on: activeField === field,
    })),
]);
</script>
