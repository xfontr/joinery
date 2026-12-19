<template>
    <article>
        <section data-dark class="py-16 sm:py-24">
            <div class="site-wrap grid items-start gap-16 lg:grid-cols-[5fr_6fr]">
                <div
                    v-if="libro.cover"
                    class="bg-[radial-gradient(60%_55%_at_50%_45%,var(--ui-bg-elevated)_0%,transparent_70%)] p-6"
                >
                    <CatalogPicture
                        :picture="libro.cover"
                        :sizes="COVER_FRAME"
                        priority
                        class="mx-auto size-auto max-h-140 max-w-90 drop-shadow-[0_36px_46px_rgb(0_0_0/60%)]"
                    />
                </div>
                <div :class="!libro.cover && 'lg:col-span-2'">
                    <p
                        v-if="libro.number"
                        class="mb-5 text-numeral font-light tracking-numeral text-highlighted"
                    >
                        <small class="mr-1.5 align-top text-numeral-mark text-primary">{{
                            $t("books.number")
                        }}</small>{{ libro.number }}
                    </p>
                    <p class="mb-3.5 eyebrow text-primary">
                        {{ $t(`libro.series.${libro.series ?? "none"}`) }}
                    </p>
                    <h1 class="mb-8 text-feature">{{ libro.title }}</h1>
                    <ReadingProse :html="libro.html" class="text-body text-toned" />
                    <UButton v-if="hasContact" to="/contacto/" size="xl" class="mt-4">
                        {{ $t("libro.order") }}
                    </UButton>
                </div>
            </div>
        </section>

        <section v-if="people.length" class="py-16 sm:py-24">
            <div class="site-wrap">
                <PeopleProtagonistGrid :people :eyebrow="$t('libro.protagonists.eyebrow')">
                    <template #title="{ count }">
                        {{ $t("libro.protagonists.title", count) }}
                    </template>
                </PeopleProtagonistGrid>
            </div>
        </section>
    </article>
</template>

<script setup lang="ts">
import { COVER_FRAME } from "#layers/catalog/shared/constants";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { ProtagonistPortrait } from "~/types/ProtagonistPortrait";

interface Props {
    libro: Libro;
}

const props = defineProps<Props>();

const hasContact = useRouter().hasRoute("contacto");

// 0051 found a featured image on every interview; one without has nothing to show in the grid
const people = computed<ProtagonistPortrait[]>(() =>
    props.libro.protagonists.flatMap(({ name, honorific, role, path, portrait }) =>
        portrait ? [{ name, honorific, role, portrait, to: path }] : [],
    ),
);
</script>
