<template>
    <UPageSection id="ayuda" :title="$t('areas.title')" :ui="{ title: 'text-left' }">
        <ul class="grid gap-x-14 gap-y-11 sm:grid-cols-2 lg:grid-cols-3">
            <li v-for="item in items" :key="item.title" class="flex flex-col gap-2">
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
</script>
