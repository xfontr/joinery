<template>
    <div :class="ui.root">
        <span :class="ui.icon">
            <UIcon name="i-lucide-check" class="size-5" />
        </span>
        <component :is="`h${level}`" ref="heading" tabindex="-1" :class="ui.heading">
            {{ title }}
        </component>
        <p v-if="$slots.default" :class="ui.body">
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

const ui = useAppConfig().forms.successPanel;

const heading = useTemplateRef<HTMLHeadingElement>("heading");

onMounted(() => heading.value?.focus());
</script>
