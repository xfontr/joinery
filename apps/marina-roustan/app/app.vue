<template>
    <UApp :locale="locales[locale]">
        <NuxtRouteAnnouncer />
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </UApp>
</template>

<script setup lang="ts">
import { es, fr } from "@nuxt/ui/locale";

const locales = { es, fr };
const { locale } = useI18n();
</script>
