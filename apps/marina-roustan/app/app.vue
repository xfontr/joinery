<template>
    <UApp :locale="locales[locale]">
        <NuxtLayout>
            <NuxtPage />
        </NuxtLayout>
    </UApp>
</template>

<script setup lang="ts">
import { en, es } from "@nuxt/ui/locale";

const locales = { es, en };
const { locale } = useI18n();
</script>
