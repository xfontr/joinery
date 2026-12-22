<template>
    <article class="pb-16 sm:pb-24">
        <header class="site-wrap">
            <UBreadcrumb :items="crumbs" separator-icon="i-lucide-slash" class="pt-6" />

            <div
                class="grid gap-x-12 gap-y-8 border-b border-accented pt-6 pb-10 md:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_17rem]"
            >
                <div
                    v-if="libro.cover"
                    class="flex h-72 items-end justify-center bg-muted p-5 max-md:h-60 max-md:w-48"
                >
                    <CatalogPicture
                        :picture="libro.cover"
                        :sizes="COVER_FRAME"
                        priority
                        class="max-h-full w-auto drop-shadow-cover-md"
                    />
                </div>
                <div class="min-w-0" :class="!libro.cover && 'md:col-span-2 xl:col-span-2'">
                    <p v-if="label" class="font-sans text-meta text-muted">{{ label }}</p>
                    <h1 class="mt-1 text-section">{{ libro.title }}</h1>
                    <LibroSummary :html="libro.html" :length="libro.textLength">
                        <UButton :to="{ name: 'contacto' }" color="neutral" size="xl">
                            {{ $t("libro.order") }}
                        </UButton>
                    </LibroSummary>
                </div>
                <LibroFacts :libro :among />
            </div>
        </header>

        <LibroInside v-if="libro.protagonists.length" :people />
        <LibroRelated v-if="related?.length" :books="related" :field="libro.field" />
    </article>
</template>

<script setup lang="ts">
import { COVER_FRAME, WALL_FACES } from "#layers/catalog/shared/constants";
import type { Libro } from "#layers/catalog/shared/types/Libro";

interface Props {
    libro: Libro;
}

const { libro } = defineProps<Props>();

const { t } = useI18n();
const bookLabel = useBookLabel();

const crumbs = computed(() => [
    { label: t("nav.books"), to: { name: "libros" }, active: false },
    {
        label: t(`libro.series.${libro.series ?? "none"}`),
        to: { name: "libros", query: libro.series ? { serie: libro.series } : {} },
        active: false,
    },
]);

const label = computed(() => bookLabel(libro));

const rank = featuredRank(WALL_FACES);

const people = computed(() =>
    libro.protagonists.map(({ name, role, path, portrait }) => ({
        name,
        role,
        to: path,
        portrait,
        featured: rank(path),
    })),
);

const best = computed(() =>
    people.value
        .filter(({ featured }) => featured !== undefined)
        .sort(byFeatured)
        .slice(0, 4),
);

const among = computed(() => best.value.map(({ name }) => name));

const { data: related } = await useRelatedBooks(() => libro);
</script>
