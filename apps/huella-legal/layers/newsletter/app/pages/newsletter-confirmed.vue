<template>
    <UContainer class="py-12 md:py-20">
        <NewsletterConfirmation />
    </UContainer>
</template>

<script setup lang="ts">
definePageMeta({ name: "newsletterConfirmed", path: "/suscripcion-confirmada/" });

const { t } = useI18n();

useSeoMeta({ title: () => t("newsletterConfirmed.title") });
</script>
