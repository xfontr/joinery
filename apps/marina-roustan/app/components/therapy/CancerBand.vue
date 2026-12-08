<template>
    <section data-dark>
        <div class="site-wrap grid items-center gap-12 py-24 md:grid-cols-narrow-wide md:py-32">
            <NuxtImg
                format="webp"
                loading="lazy"
                :src="book.image"
                sizes="192px md:288px"
                :alt="$t('cancer.cover', { title: book.title })"
                width="500"
                height="800"
                class="mx-auto w-48 drop-shadow-2xl md:w-72"
            />
            <div class="flex flex-col items-start gap-6">
                <p class="text-base">{{ $t("cancer.kicker") }}</p>
                <h2 class="text-4xl md:text-6xl">
                    {{ $t("cancer.title") }}
                </h2>
                <p class="max-w-xl text-lg md:text-xl">
                    {{ $t("cancer.lead") }}
                </p>
                <I18nT scope="global" keypath="cancer.book" tag="p" class="max-w-xl text-lg">
                    <template #title>
                        <em>{{ book.title }}</em>
                    </template>
                </I18nT>
                <UButton
                    :to="{ hash: '#contacto' }"
                    color="secondary"
                    size="xl"
                    :label="$t('cancer.cta')"
                    class="mt-2 px-8"
                />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
interface Book {
    title: string;
    image: string;
}

interface Props {
    book: Book;
}

defineProps<Props>();
</script>
