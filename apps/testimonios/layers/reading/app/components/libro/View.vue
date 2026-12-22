<template>
    <article class="pb-16 sm:pb-24">
        <header class="site-wrap">
            <nav :aria-label="$t('libro.crumbs')" class="pt-6 font-sans text-meta text-muted">
                <ULink :to="{ name: 'libros' }" class="hover:text-primary hover:underline">
                    {{ $t("nav.books") }}
                </ULink>
                <span aria-hidden="true" class="px-1.5">/</span>
                <ULink
                    :to="{ name: 'libros', query: libro.series ? { serie: libro.series } : {} }"
                    class="hover:text-primary hover:underline"
                >
                    {{ $t(`libro.series.${libro.series ?? "none"}`) }}
                </ULink>
            </nav>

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
                        class="max-h-full w-auto drop-shadow-[0_18px_22px_rgb(0_0_0/35%)]"
                    />
                </div>
                <div class="min-w-0" :class="!libro.cover && 'md:col-span-2 xl:col-span-2'">
                    <p v-if="label" class="font-sans text-meta text-muted">{{ label }}</p>
                    <h1 class="mt-1 text-section">{{ libro.title }}</h1>
                    <LibroSummary :html="libro.html">
                        <UButton
                            v-if="hasContact"
                            to="/contacto/"
                            color="neutral"
                            size="xl"
                            class="rounded-none"
                        >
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

const props = defineProps<Props>();

const { t } = useI18n();

const hasContact = useRouter().hasRoute("contacto");

const label = computed(() =>
    [
        props.libro.series && t(`libro.series.${props.libro.series}`),
        props.libro.number && `${t("books.number")} ${props.libro.number}`,
    ]
        .filter(Boolean)
        .join(" · "),
);

const rank = featuredRank(WALL_FACES);

const people = computed(() =>
    props.libro.protagonists.map(({ name, role, path, portrait }) => ({
        name,
        role,
        to: path,
        portrait,
        featured: rank(path),
    })),
);

const among = computed(() =>
    people.value
        .filter(({ featured }) => featured !== undefined)
        .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0))
        .slice(0, 4)
        .map(({ name }) => name),
);

const { data: related } = await useRelatedBooks(() => props.libro);
</script>
