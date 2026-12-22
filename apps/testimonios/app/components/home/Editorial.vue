<template>
    <div>
        <HomeEditorLetter :eyebrow="$t('home.letter.eyebrow')">
            <template #side>{{ $t("home.letter.side") }}</template>
            <I18nT keypath="home.letter.names" tag="p" scope="global">
                <template v-for="key in NAMES" :key #[key]>
                    <b>{{ $t(`home.letter.people.${key}`) }}</b>
                </template>
            </I18nT>
            <p>{{ $t("home.letter.many") }}</p>
            <p>{{ $t("home.letter.volumes") }}</p>
        </HomeEditorLetter>
        <div class="site-wrap">
            <HomeFigures :figures />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { Figure } from "~/types/Figure";

// The names the letter sets in bold, one slot of `home.letter.names` each
const NAMES = [
    "suarez",
    "calvoSotelo",
    "cruyff",
    "samaranch",
    "carreras",
    "bofill",
    "roig",
    "lara",
    "otero",
    "gabilondo",
] as const;

const { tm, rt } = useI18n();

const figures = computed((): Figure[] =>
    (tm("home.figures") as unknown as Figure[]).map(({ value, label }) => ({
        value: rt(value),
        label: rt(label),
    })),
);
</script>
