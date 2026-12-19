<template>
    <Portada :people="faces" :total :eyebrow="$t('home.hero.eyebrow')" intro>
        <template #title>
            <I18nT keypath="home.hero.title" scope="global">
                <template #em>
                    <em>{{ $t("home.hero.titleEm") }}</em>
                </template>
            </I18nT>
        </template>
        <I18nT keypath="home.hero.lead" scope="global">
            <template #people>
                <b>{{ $t("home.hero.people") }}</b>
            </template>
            <template #books>
                <b>{{ $t("home.hero.books") }}</b>
            </template>
        </I18nT>
        <template #actions>
            <UButton to="#protagonistas" size="xl">{{ $t("home.hero.protagonists") }}</UButton>
            <UButton to="#libros" size="xl" color="neutral" variant="outline">
                {{ $t("home.hero.collection") }}
            </UButton>
        </template>
    </Portada>
</template>

<script setup lang="ts">
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    faces: ProtagonistPortrait[];
    total?: number;
}

defineProps<Props>();
</script>
