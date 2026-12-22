<template>
    <div
        class="flex flex-wrap items-center justify-between gap-4 border-b border-default pb-4 font-sans"
    >
        <div class="flex flex-wrap items-center gap-2">
            <p role="status" class="mr-2 font-serif text-subtitle text-highlighted">
                {{ $t("directory.count", { count: shown }, count) }}
            </p>
            <button
                v-for="chip in chips"
                :key="chip.label"
                type="button"
                class="inline-flex min-h-11 items-center gap-1.5 bg-muted px-3 text-caption text-highlighted hover:bg-accented"
                :aria-label="$t('directory.clear', { label: chip.label })"
                @click="emit('clear', chip.clear)"
            >
                {{ chip.label }}<UIcon name="i-lucide-x" class="size-3.5" />
            </button>
        </div>
        <div
            class="flex border-[1.5px] border-accented"
            role="group"
            :aria-label="$t('directory.order.label')"
        >
            <button
                v-for="option in orders"
                :key="option.label"
                type="button"
                class="min-h-11 px-4 text-control"
                :class="option.on ? 'bg-inverted text-inverted' : 'text-highlighted hover:bg-muted'"
                :aria-pressed="option.on"
                @click="emit('order', option.value)"
            >
                {{ option.label }}
            </button>
        </div>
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

const props = defineProps<Props>();

const emit = defineEmits<{
    clear: [patch: Chip["clear"]];
    order: [orden: "libro" | undefined];
}>();

const { t } = useI18n();

const shown = computed(() => props.count.toLocaleString("es"));

const orders = computed(() => [
    { value: undefined, label: t("directory.order.az"), on: !props.byBook },
    { value: "libro" as const, label: t("directory.order.book"), on: props.byBook },
]);
</script>
