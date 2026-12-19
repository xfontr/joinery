<template>
    <section class="py-16 sm:py-24">
        <div class="site-wrap">
            <BaseSectionHead
                :eyebrow="$t('home.praise.eyebrow')"
                :title="$t('home.praise.title')"
                class="mb-12"
            />
            <div class="mb-16 grid gap-12 lg:grid-cols-[7fr_5fr]">
                <QuotesFeaturedQuote :quote="praise.featured" />
                <QuotesHighlightedLetter
                    :label="$t('home.praise.letterLabel')"
                    :quote="praise.letter"
                    :highlight="$t('home.praise.letterHighlight')"
                />
            </div>
            <QuotesQuoteGrid :quotes="praise.quotes" />
        </div>
    </section>
</template>

<script setup lang="ts">
import type { Quote } from "~/types/Quote";

const { tm, rt } = useI18n();

const read = (quote: Quote): Quote => ({
    text: rt(quote.text),
    name: rt(quote.name),
    role: rt(quote.role),
});

const praise = computed(() => ({
    featured: read(tm("home.praise.featured") as unknown as Quote),
    letter: read(tm("home.praise.letter") as unknown as Quote),
    quotes: (tm("home.praise.quotes") as unknown as Quote[]).map(read),
}));
</script>
