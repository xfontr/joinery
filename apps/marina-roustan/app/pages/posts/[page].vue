<template>
    <PostsListing :page />
</template>

<script setup lang="ts">
// Page 1 is /publicaciones/ alone, so the pattern leaves `1` and `01` to the 404 catch-all
definePageMeta({ path: "/publicaciones/pagina/:page([2-9]|[1-9]\\d+)/" });

const route = useRoute();
const page = computed(() => Number(route.params.page));
</script>
