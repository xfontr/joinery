<template>
    <UPageSection id="ayuda" :title="$t('areas.title')" :ui="{ title: 'text-left' }">
        <ul ref="list" class="grid gap-x-14 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
            <li
                v-for="(item, index) in items"
                :key="item.title"
                :data-reveal="index % 3"
                class="flex flex-col gap-2"
            >
                <h3 class="text-2xl">{{ item.title }}</h3>
                <p class="text-muted">{{ item.body }}</p>
            </li>
        </ul>
    </UPageSection>
</template>

<script setup lang="ts">
interface Area {
    title: string;
    body: string;
}

interface Props {
    items: Area[];
}

defineProps<Props>();

const list = useTemplateRef("list");
useReveal(list);
</script>
