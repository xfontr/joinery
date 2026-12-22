<template>
    <div ref="root">
        <slot :items="visibleItems" />

        <div v-if="visibleItems.length < items.length" class="mt-10 flex justify-center">
            <UButton
                variant="outline"
                color="neutral"
                :label
                trailing-icon="i-lucide-chevron-down"
                @click="showAll"
            />
        </div>
    </div>
</template>

<script setup lang="ts" generic="T">
interface Props {
    items: T[];
    limit: number;
    label: string;
}

const { items, limit } = defineProps<Props>();

const expanded = ref<boolean>(false);
const root = useTemplateRef("root");

const visibleItems = computed<T[]>(() =>
    expanded.value ? items : items.slice(0, limit),
);

// The button unmounts as it is pressed, so focus moves to the first item it revealed
const showAll = async (): Promise<void> => {
    expanded.value = true;
    await nextTick();
    // Assumes every revealed item renders exactly one link
    root.value?.querySelectorAll("a")[limit]?.focus();
};
</script>
