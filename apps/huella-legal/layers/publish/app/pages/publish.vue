<template>
    <div>
        <BasePageIntro :breadcrumbs="[{ label: $t('publish.breadcrumb') }]">
            <PublishHeading />
            <template #aside>
                <PublishReasons />
            </template>
        </BasePageIntro>
        <UContainer class="py-16 lg:py-20">
            <PublishSteps />
        </UContainer>
        <PublishBand />
    </div>
</template>

<script setup lang="ts">
definePageMeta({ name: "publish", path: "/publicar/" });

const { t } = useI18n();

useSeoMeta({
    title: () => t("publish.breadcrumb"),
    description: () => t("publish.lead"),
});
</script>
