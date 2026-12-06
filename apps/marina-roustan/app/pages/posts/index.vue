<template>
    <PostsListing :page="1" />
</template>

<script setup lang="ts">
definePageMeta({ i18n: { paths: { es: "/publicaciones/", en: "/publications/" } } });
</script>
