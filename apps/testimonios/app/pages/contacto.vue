<template>
    <ContactBand :level="1" class="flex-1" />
</template>

<script setup lang="ts">
const { t } = useI18n();

useSeoMeta({ title: () => t("contact.eyebrow"), description: () => t("contact.lead") });
</script>
