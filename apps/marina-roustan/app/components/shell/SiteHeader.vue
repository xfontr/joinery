<template>
    <UHeader :title="$t('site.name')" to="/">
        <UNavigationMenu :items variant="link" :aria-label="$t('nav.label')" />

        <template #right>
            <UButton :to="site.contactPage" color="secondary" :label="$t('actions.appointment')" />
        </template>
    </UHeader>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const { t } = useI18n();

const items = computed(() =>
    site.nav.map((item) => ({ label: t(`nav.${item.key}`), to: item.to })),
);
</script>
