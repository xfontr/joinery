<template>
    <section class="bg-muted">
        <UContainer
            class="grid gap-12 md:grid-cols-[2fr_3fr]"
            :class="
                page ? 'max-w-7xl px-5 pt-16 sm:px-5 md:px-10 md:pt-24 lg:px-10' : 'pt-24 md:pt-32'
            "
        >
            <NuxtImg
                format="webp"
                :fetchpriority="page ? 'high' : undefined"
                :loading="page ? undefined : 'lazy'"
                :src="portrait"
                :sizes="page ? '208px md:256px' : '256px md:320px'"
                :alt="$t('hola.portrait')"
                width="319"
                height="546"
                class="order-2 mx-auto self-end md:order-1"
                :class="page ? 'w-52 md:w-64' : 'w-64 md:w-80'"
            />
            <div
                class="order-1 flex flex-col justify-center gap-6 md:order-2"
                :class="page ? 'md:pb-24' : 'md:pb-32'"
            >
                <component :is="page ? 'h1' : 'h2'" class="text-4xl md:text-6xl">
                    {{ page ? $t("hola.pageTitle") : $t("hola.title") }}
                </component>
                <p v-for="line in body" :key="line" class="max-w-2xl text-lg md:text-xl">
                    {{ line }}
                </p>
                <ul class="flex flex-wrap gap-2">
                    <li
                        v-for="item in credentials"
                        :key="item"
                        class="rounded-full bg-elevated px-4 py-2 text-sm font-medium text-highlighted"
                    >
                        {{ item }}
                    </li>
                </ul>
                <div v-if="!page" class="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                    <UButton
                        to="#contacto"
                        color="secondary"
                        size="xl"
                        :label="$t('actions.writeMe')"
                        class="px-8"
                    />
                    <span class="text-base text-muted">{{
                        $t("site.book", { count: articles })
                    }}</span>
                </div>
            </div>
        </UContainer>
    </section>
</template>

<script setup lang="ts">
interface Props {
    portrait: string;
    body: string[];
    credentials: string[];
    /** How many articles the books-and-articles line counts, which only the home page shows. */
    articles?: number;
    /** Sobre mí's own intro: the page's h1, with no call to write. */
    page?: boolean;
}

defineProps<Props>();
</script>
