<template>
    <article v-if="testimonio">
        <p>{{ volumes }}</p>
        <h1>{{ testimonio.name }}</h1>
        <p v-if="testimonio.role">{{ testimonio.role }}</p>
        <CatalogPicture
            v-if="testimonio.portrait"
            :picture="testimonio.portrait"
            sizes="240px"
            decorative
            priority
        />
        <!-- eslint-disable-next-line vue/no-v-html -- sanitised on the server by toSafeHtml -->
        <div v-if="testimonio.body.format === 'html'" v-html="testimonio.body.html" />
        <a v-else :href="testimonio.body.url">{{ $t("testimonio.pdf") }}</a>
    </article>
</template>

<script setup lang="ts">
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

// A bare render until the testimonio-page block gives it a layout
definePageMeta({ name: "interview", path: "/:kind(entrevista|prologo)/:slug/" });

const { kind, slug } = useRoute().params as { kind: string; slug: string };

const { data: testimonio, error } = await useFetch<Testimonio>(`/api/testimonios/${kind}/${slug}`);

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (error.value) {
    throw createError({
        status: error.value.statusCode,
        statusText: error.value.statusMessage,
        fatal: import.meta.client,
    });
}

const volumes = computed(() => testimonio.value?.volumes.map(({ name }) => name).join(" · "));

useSeoMeta({
    title: () => testimonio.value?.name,
    description: () => testimonio.value?.seo?.description,
});
</script>
