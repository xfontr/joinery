<template>
    <div>
        <HomeHero :faces="home?.faces ?? []" :total="home?.total" />
        <HomeEditorial />
        <HomePraise />
        <HomeCollection :books="home?.books ?? []" :latest="home?.latest" />
        <HomeFaces :faces="home?.faces ?? []" />
        <HomeLetters :letters="home?.letters ?? []" />
        <HomeFounder
            :eyebrow="$t('founder.eyebrow')"
            name="Àngel Font"
            :lead="$t('founder.lead')"
            :photo
            :alt="$t('founder.alt')"
            :caption="$t('founder.caption')"
            class="border-t border-default"
        >
            <I18nT keypath="founder.text" tag="p">
                <template #book><i>La transición política española</i></template>
                <template #director><b>Àldric Font</b></template>
            </I18nT>
        </HomeFounder>
        <ContactBand />
    </div>
</template>

<script setup lang="ts">
import type { Carta } from "#layers/catalog/shared/types/Carta";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";
import photo from "~/assets/founder.jpg";
import type { CollectionBook } from "~/types/CollectionBook";

// The wall's 20 by 8
const FACES = 160;
const LETTERS = 9;
// The newest volume with a WordPress page; the next one replaces it here
const LATEST = "biografias-relevantes-empresarios-de-cosmetica-y-belleza";

const { t } = useI18n();

const toBook = ({ path, title, series, number, cover }: Libro): CollectionBook[] =>
    cover ? [{ title, cover: cover.src, to: path, series, number }] : [];

// Runs where the page renders, so only what the home shows reaches its payload
const { data: home, error } = await useAsyncData("home", async () => {
    const [interviews, libros, cartas] = await Promise.all([
        $fetch<TestimonioSummary[]>("/api/testimonios/entrevista"),
        $fetch<Libro[]>("/api/libros"),
        $fetch<Carta[]>("/api/cartas"),
    ]);
    const portrayed = interviews.filter(({ portrait }) => portrait);
    const latest = libros.find(({ slug }) => slug === LATEST);
    const [latestBook] = latest ? toBook(latest) : [];

    return {
        total: portrayed.length,
        faces: sortByVolume(portrayed)
            .slice(0, FACES)
            .map(({ name, role, path, portrait }) => ({
                name,
                role,
                image: portrait?.src ?? "",
                to: path,
            })),
        books: libros.flatMap(toBook),
        latest: latestBook && { ...latestBook, description: latest?.seo?.description },
        letters: cartas.slice(0, LETTERS).map(toReceivedLetter),
    };
});

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (error.value) {
    throw createError({
        status: error.value.statusCode,
        statusText: error.value.statusMessage,
        fatal: import.meta.client,
    });
}

useSeoMeta({ title: () => t("home.title"), description: () => t("home.description") });
</script>
