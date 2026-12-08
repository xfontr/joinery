<template>
    <PageStandard v-if="page" :page />
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/aviso-legal/", fr: "/mentions-legales/" } } });

const page = await useLegalPage("legal");
</script>
