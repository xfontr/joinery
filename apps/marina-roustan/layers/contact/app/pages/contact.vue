<template>
    <ContactSection :level="1">
        <div class="flex flex-col gap-6">
            <FormReplyNotice
                :title="$t('formReplyNotice.title')"
                :description="$t('formReplyNotice.description')"
            />
            <ContactForm :level="2" />
        </div>
    </ContactSection>
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/contacto/", en: "/contact/" } } });

const { t } = useI18n();

useSeoMeta({
    title: `${t("contact.title")} - ${t("site.name")}`,
    description: t("contact.lead"),
});
</script>
