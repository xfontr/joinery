<template>
    <div class="flex flex-col items-start gap-4">
        <component :is="`h${level}`" ref="heading" tabindex="-1" class="outline-none">
            {{ title }}
        </component>
        <p v-if="$slots.default">
            <slot />
        </p>
    </div>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    level?: 2 | 3 | 4;
}

const { level = 3 } = defineProps<Props>();

const heading = useTemplateRef<HTMLHeadingElement>("heading");

onMounted(() => heading.value?.focus());
</script>
