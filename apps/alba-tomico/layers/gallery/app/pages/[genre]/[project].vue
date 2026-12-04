<template>
    <GalleryFilmstrip :project>
        <GalleryBackLink :to="back" :genre="name" />
    </GalleryFilmstrip>
</template>

<script setup lang="ts">
const route = useRoute("genre-project");
const { name, genre } = await useGenreRoute();

const project = genre.value.projects.find(({ slug }) => slug === route.params.project);

if (!project) throw createError({ status: 404, fatal: import.meta.client });

const { t } = useI18n();

usePageSeo({
    title: project.title,
    description: t("meta.project", { project: project.title }),
    photo: project.photos[0],
});

const back = `/${name}`;
useFilmstripKeys(back);
</script>
