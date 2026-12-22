<template>
    <article class="pb-16 sm:pb-24">
        <header class="site-wrap">
            <UBreadcrumb :items="crumbs" separator-icon="i-lucide-slash" class="pt-6" />
            <div
                class="grid items-end gap-x-12 gap-y-4 border-b border-accented pt-6 pb-8 md:grid-cols-[minmax(0,1fr)_auto]"
            >
                <div>
                    <h1 class="text-section">{{ testimonio.name }}</h1>
                    <p v-if="testimonio.role" class="mt-3 text-lead text-muted">
                        {{ testimonio.role }}
                    </p>
                </div>
                <p class="font-sans text-meta text-muted">{{ meta }}</p>
            </div>
        </header>

        <div class="site-wrap grid gap-x-16 gap-y-10 pt-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <TestimonioAside :testimonio />
            <div class="min-w-0">
                <ReadingProse
                    v-if="testimonio.body.format === 'html'"
                    :html="testimonio.body.html"
                />
                <div v-else class="max-w-measure">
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

        <TestimonioPeers v-if="testimonio.book?.peers.length" :book="testimonio.book" />
        <TestimonioNeighbours :testimonio />
    </article>
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

interface Props {
    testimonio: Testimonio;
}

const { testimonio } = defineProps<Props>();

const { t } = useI18n();

const crumbs = computed(() => [
    { label: t("nav.protagonists"), to: { name: "nuestros-protagonistas" }, active: false },
    ...(testimonio.book
        ? [{ label: testimonio.book.title, to: testimonio.book.path, active: false }]
        : []),
]);

const meta = computed(() =>
    [
        t(`testimonio.kind.${testimonio.kind}`),
        testimonio.writtenOn &&
            t("testimonio.writtenOn", { date: formatLetterDate(testimonio.writtenOn) }),
    ]
        .filter(Boolean)
        .join(" · "),
);
</script>
