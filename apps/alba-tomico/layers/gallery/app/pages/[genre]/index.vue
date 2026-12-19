<template>
    <GalleryScatter v-if="genre.scatter" :items :styles="genre.scatter">
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
    </GalleryScatter>
    <GalleryGrid v-else :items :zoomable>
        <h1 class="sr-only">{{ $t(`menu.${name}`) }}</h1>
    </GalleryGrid>
</template>

<script setup lang="ts">
const { name, genre } = await useGenreRoute();

const items = computed(() => scatterItems(genre.value));
const zoomable = computed(() => genre.value.name === "travel");

const { t } = useI18n();
const title = t(`menu.${name}`);

usePageSeo({
    title,
    description: t("meta.genre", { genre: title }),
    photo: items.value[0]?.photo,
});
</script>
