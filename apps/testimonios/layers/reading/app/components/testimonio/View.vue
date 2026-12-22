<template>
    <article class="pb-16 sm:pb-24">
        <header class="site-wrap">
            <nav :aria-label="$t('libro.crumbs')" class="pt-6 font-sans text-meta text-muted">
                <ULink
                    :to="{ name: 'nuestros-protagonistas' }"
                    class="hover:text-primary hover:underline"
                >
                    {{ $t("nav.protagonists") }}
                </ULink>
                <template v-if="testimonio.book">
                    <span aria-hidden="true" class="px-1.5">/</span>
                    <ULink :to="testimonio.book.path" class="hover:text-primary hover:underline">
                        {{ testimonio.book.title }}
                    </ULink>
                </template>
            </nav>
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

        <TestimonioPeers v-if="testimonio.book?.peers.length" :book="testimonio.book" />
        <TestimonioNeighbours :testimonio />
    </article>
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

interface Props {
    testimonio: Testimonio;
}

const props = defineProps<Props>();

const { t } = useI18n();

const meta = computed(() =>
    [
        t(`testimonio.kind.${props.testimonio.kind}`),
        props.testimonio.writtenOn &&
            t("testimonio.writtenOn", { date: formatLetterDate(props.testimonio.writtenOn) }),
    ]
        .filter(Boolean)
        .join(" · "),
);
</script>
