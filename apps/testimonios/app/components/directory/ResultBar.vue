<template>
    <div
        class="flex flex-wrap items-center justify-between gap-4 border-b border-default pb-4 font-sans"
    >
        <div class="flex flex-wrap items-center gap-2">
            <p role="status" class="mr-2 font-serif text-subtitle text-highlighted">
                {{ $t("directory.count", { count: shown }, count) }}
            </p>
            <UButton
                v-for="chip in chips"
                :key="chip.label"
                color="neutral"
                variant="soft"
                trailing-icon="i-lucide-x"
                :label="chip.label"
                :aria-label="$t('directory.clear', { label: chip.label })"
                class="bg-muted px-3 text-caption font-normal text-highlighted hover:bg-accented"
                :ui="{ trailingIcon: 'size-3.5' }"
                @click="emit('clear', chip.clear)"
            />
        </div>
        <UFieldGroup role="group" :aria-label="$t('directory.order.label')">
            <UButton
                v-for="option in orders"
                :key="option.label"
                color="neutral"
                :variant="option.on ? 'solid' : 'outline'"
                :label="option.label"
                :aria-pressed="option.on"
                class="px-4 text-control font-normal"
                :class="
                    option.on
                        ? 'hover:bg-inverted'
                        : 'text-highlighted ring-accented hover:bg-muted hover:text-highlighted'
                "
                @click="emit('order', option.value)"
            />
        </UFieldGroup>
    </div>
</template>

<script setup lang="ts">
interface Chip {
    label: string;
    clear: Record<string, undefined>;
}

interface Props {
    count: number;
    chips: Chip[];
    byBook: boolean;
}

const { count, byBook } = defineProps<Props>();

const emit = defineEmits<{
    clear: [patch: Chip["clear"]];
    order: [orden: "libro" | undefined];
}>();

const { t, n } = useI18n();

const shown = computed(() => n(count));

const orders = computed(() => [
    { value: undefined, label: t("directory.order.az"), on: !byBook },
    { value: "libro" as const, label: t("directory.order.book"), on: byBook },
]);
</script>
