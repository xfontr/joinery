<template>
    <PostsListing :page />
</template>

<script setup lang="ts">
definePageMeta({
    i18n: { paths: { es: "/publicaciones/pagina/[page]/", fr: "/publications/page/[page]/" } },
});

// Page 1 is the listing's own path alone, so `1` and `01` 404 like any unknown path
const PAGE = /^(?:[2-9]|[1-9]\d+)$/;

const route = useRoute();
const param = String(route.params.page);

if (!PAGE.test(param)) {
    throw createError({ status: 404, fatal: import.meta.client });
}

const page = computed(() => Number(route.params.page));
</script>
