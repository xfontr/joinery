<template>
    <div
        class="flex flex-col items-start gap-4 rounded-md border border-default bg-default p-6 md:p-8"
    >
        <span
            class="flex size-11 items-center justify-center rounded-full bg-secondary text-inverted"
        >
            <UIcon name="i-lucide-check" class="size-5" />
        </span>
        <component
            :is="`h${level}`"
            ref="heading"
            tabindex="-1"
            class="text-3xl text-highlighted outline-none"
        >
            {{ title }}
        </component>
        <p v-if="$slots.default" class="max-w-prose">
            <slot />
        </p>
    </div>
</template>

<script setup lang="ts">
interface Props {
    title: string;
    level?: 2 | 3 | 4;
}

withDefaults(defineProps<Props>(), { level: 3 });

const heading = useTemplateRef<HTMLHeadingElement>("heading");

onMounted(() => heading.value?.focus());
</script>
