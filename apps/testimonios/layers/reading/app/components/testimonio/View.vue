<template>
    <article class="site-wrap py-16 sm:py-24">
        <header class="mb-12 max-w-205">
            <p class="mb-3.5 eyebrow">
                <span>{{ $t(`testimonio.kind.${testimonio.kind}`) }}</span>
                <template v-for="volume in testimonio.volumes" :key="volume.slug">
                    <span aria-hidden="true"> · </span>
                    <ULink v-if="volume.path" :to="volume.path" class="hover:underline">{{
                        volume.name
                    }}</ULink>
                    <span v-else>{{ volume.name }}</span>
                </template>
            </p>
            <h1 class="text-title">{{ testimonio.name }}</h1>
            <p v-if="testimonio.role" class="mt-4 text-lead text-muted">{{ testimonio.role }}</p>
            <p v-if="writtenOn" class="mt-4 font-sans text-meta text-muted">
                {{ $t("testimonio.writtenOn", { date: writtenOn }) }}
            </p>
        </header>

        <div class="grid gap-12 lg:grid-cols-[4fr_8fr] lg:gap-16">
            <figure v-if="testimonio.portrait" class="lg:sticky lg:top-24 lg:self-start">
                <!-- One frame size, so each of the ~5,800 portraits stays one file in the deploy -->
                <CatalogPicture
                    :picture="testimonio.portrait"
                    sizes="240px"
                    priority
                    class="h-auto w-60 grayscale sepia-[0.15]"
                />
            </figure>

            <div :class="!testimonio.portrait && 'lg:col-span-2'">
                <ReadingProse
                    v-if="testimonio.body.format === 'html'"
                    :html="testimonio.body.html"
                />
                <div v-else class="max-w-[52ch]">
                    <p class="mb-6 text-standfirst">{{ $t("testimonio.pdfLead") }}</p>
                    <UButton
                        :to="testimonio.body.url"
                        target="_blank"
                        size="xl"
                        icon="i-lucide-file-text"
                        :aria-label="$t('a11y.newTab', { label: $t('testimonio.pdf') })"
                    >
                        {{ $t("testimonio.pdf") }}
                    </UButton>
                </div>
            </div>
        </div>

        <nav
            v-if="testimonio.previous || testimonio.next"
            :aria-label="$t('testimonio.neighbours')"
            class="mt-20 grid gap-6 border-t border-accented pt-8 font-sans sm:grid-cols-2"
        >
            <ULink
                v-if="testimonio.previous"
                raw
                :to="testimonio.previous.path"
                rel="prev"
                class="group flex min-h-11 flex-col"
            >
                <span class="text-meta text-muted">{{ $t("testimonio.previous") }}</span>
                <span class="font-serif text-subtitle text-highlighted group-hover:underline">
                    {{ testimonio.previous.name }}
                </span>
            </ULink>
            <ULink
                v-if="testimonio.next"
                raw
                :to="testimonio.next.path"
                rel="next"
                class="group flex min-h-11 flex-col sm:col-start-2 sm:text-right"
            >
                <span class="text-meta text-muted">{{ $t("testimonio.next") }}</span>
                <span class="font-serif text-subtitle text-highlighted group-hover:underline">
                    {{ testimonio.next.name }}
                </span>
            </ULink>
        </nav>
    </article>
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

interface Props {
    testimonio: Testimonio;
}

const props = defineProps<Props>();

const writtenOn = computed(
    () => props.testimonio.writtenOn && formatLetterDate(props.testimonio.writtenOn),
);
</script>
