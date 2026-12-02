<template>
    <div class="border-t border-default bg-muted">
        <UContainer class="py-16 lg:py-20">
            <ArticleProse :lead="guide.body.lead" :html="guide.body.html" />
        </UContainer>
    </div>
</template>

<script setup lang="ts">
const { guide } = defineProps<Props>();

interface Props {
    guide: Page;
}
</script>
