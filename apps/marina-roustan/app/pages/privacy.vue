<template>
    <PageStandard v-if="page" :page />
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/privacidad/", fr: "/confidentialite/" } } });

const page = await useLegalPage("privacy");
</script>
