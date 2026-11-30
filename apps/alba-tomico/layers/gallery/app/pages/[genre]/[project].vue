<template>
    <div ref="runway" data-runway class="absolute top-0 left-0 w-full" :style="runwayStyle">
        <section
            :aria-label="project.title"
            class="w-full wide:sticky wide:top-0 wide:h-screen wide:overflow-hidden"
        >
            <h1 class="sr-only">{{ project.title }}</h1>
            <div ref="track" class="flex flex-col gap-s wide:h-full wide:w-max wide:flex-row">
                <figure
                    v-for="{ photo, style, sizes, priority } in frames"
                    :key="photo.src"
                    data-frame
                    class="relative w-full overflow-hidden wide:h-full wide:w-auto wide:shrink-0"
                    :style
                >
                    <GenresPhoto
                        :photo
                        :sizes
                        :fetchpriority="priority"
                        placeholder
                        data-parallax
                        class="absolute inset-0 size-full object-cover"
                    />
                </figure>
            </div>
        </section>

        <NuxtLink
            :to="back"
            data-theme="default"
            class="fixed bottom-m left-m z-m flex h-11 items-center text-m text-default mix-blend-difference bracketed"
        >
            <span aria-hidden="true">{{ $t("project.back") }}</span> {{ $t(`menu.${name}`) }}
        </NuxtLink>
    </div>
</template>

<script setup lang="ts">
const route = useRoute("genre-project");
const { name, genre } = await useGenreRoute();

const project = genre.value.projects.find(({ slug }) => slug === route.params.project);

if (!project) throw createError({ status: 404, fatal: import.meta.client });

const { runwayStyle } = useFilmstrip(
    useTemplateRef("runway"),
    useTemplateRef("track"),
    () => project.photos,
);
const carried = useCarriedCover();
const { t } = useI18n();

usePageSeo({
    title: project.title,
    description: t("meta.project", { project: project.title }),
    photo: project.photos[0],
});

const frames = computed(() =>
    project.photos.map((photo, order) => ({
        photo,
        sizes: filmstripSizes(photo),
        priority: order === 0 ? "high" : "low",
        style: {
            aspectRatio: `${photo.width} / ${photo.height}`,
            ...(order === 0 ? carriedStyle(route.path, carried.value) : undefined),
        },
    })),
);

const back = `/${name}`;
useFilmstripKeys(back);
</script>

<style scoped>
@reference "../../../../design/app/assets/main.css";

[data-runway] {
    @variant wide {
        height: var(--runway);
    }
}
</style>
