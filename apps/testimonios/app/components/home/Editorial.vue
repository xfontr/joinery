<template>
    <div>
        <HomeEditorLetter :eyebrow="$t('home.letter.eyebrow')">
            <template #side>{{ $t("home.letter.side") }}</template>
            <I18nT keypath="home.letter.names" tag="p" scope="global">
                <template v-for="(name, key) in NAMES" :key #[key]>
                    <b>{{ name }}</b>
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

const NAMES = {
    suarez: "Adolfo Suárez",
    calvoSotelo: "Leopoldo Calvo-Sotelo",
    cruyff: "Johan Cruyff",
    samaranch: "Joan Antoni Samaranch",
    carreras: "Josep Carreras",
    bofill: "Ricard Bofill",
    roig: "Juan Roig",
    lara: "José Manuel Lara",
    otero: "Julia Otero",
    gabilondo: "Iñaki Gabilondo",
} as const;

const { tm, rt } = useI18n();

const figures = computed((): Figure[] =>
    (tm("home.figures") as unknown as Figure[]).map(({ value, label }) => ({
        value: rt(value),
        label: rt(label),
    })),
);
</script>
