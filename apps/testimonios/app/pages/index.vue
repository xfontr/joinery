<template>
    <div>
        <HomeHero :faces="home?.faces ?? []" />
        <HomeEditorial />
        <HomePraise />
        <HomeCollection :books="home?.books ?? []" :latest="home?.latest" />
        <HomeFaces :faces="home?.faces ?? []" />
        <HomeLetters :letters="home?.letters ?? []" />
        <HomeFounder
            :eyebrow="$t('founder.eyebrow')"
            :name="$t('founder.name')"
            :lead="$t('founder.lead')"
            photo="/founder.jpg"
            :alt="$t('founder.alt')"
            :caption="$t('founder.caption')"
            class="border-t border-default"
        >
            <I18nT keypath="founder.text" tag="p" scope="global">
                <template #book>
                    <cite>{{ $t("founder.book") }}</cite>
                </template>
                <template #director>
                    <b>{{ $t("founder.director") }}</b>
                </template>
            </I18nT>
        </HomeFounder>
        <ContactBand />
    </div>
</template>

<script setup lang="ts">
import { LATEST_VOLUME, WALL_FACES } from "#layers/catalog/shared/constants";
import type { Carta } from "#layers/catalog/shared/types/Carta";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import type { CollectionBook } from "~/types/CollectionBook";

// The wall's 20 by 8
const FACES = 160;
const LETTERS = 9;

const { t } = useI18n();

type Portrayed = TestimonioSummary & Required<Pick<TestimonioSummary, "portrait">>;

const hasPortrait = (summary: TestimonioSummary): summary is Portrayed => Boolean(summary.portrait);

const toBook = ({ path, title, series, number, cover }: Libro): CollectionBook[] =>
    cover ? [{ title, cover, to: path, series, number }] : [];

// Runs where the page renders, so only what the home shows reaches its payload
const { data: home, error } = await useAsyncData("home", async () => {
    const [interviews, prologues, libros, cartas] = await Promise.all([
        $fetch<TestimonioSummary[]>("/api/testimonios/entrevista"),
        $fetch<TestimonioSummary[]>("/api/testimonios/prologo"),
        $fetch<Libro[]>("/api/libros"),
        $fetch<Carta[]>("/api/cartas"),
    ]);

    const latest = libros.find(({ slug }) => slug === LATEST_VOLUME);
    const [latestBook] = latest ? toBook(latest) : [];

    return {
        faces: pickWallFaces([...interviews, ...prologues], WALL_FACES, FACES)
            .filter(hasPortrait)
            .map(({ name, role, path, portrait }) => ({ name, role, portrait, to: path })),
        books: libros.flatMap(toBook),
        latest: latestBook && { ...latestBook, description: latest?.seo?.description },
        letters: cartas.slice(0, LETTERS).map(toReceivedLetter),
    };
});

throwIfFailed(error);

useSeoMeta({ title: () => t("home.title"), description: () => t("home.description") });
</script>
