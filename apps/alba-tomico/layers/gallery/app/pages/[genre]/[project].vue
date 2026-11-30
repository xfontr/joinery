<template>
    <div ref="runway" class="absolute top-0 left-0 w-full" :style="runwayStyle">
        <section :aria-label="project?.title" class="sticky top-0 h-screen w-full overflow-hidden">
            <h1 class="sr-only">{{ project?.title }}</h1>
            <div ref="track" class="flex h-full w-max gap-s">
                <figure
                    v-for="(photo, order) in project?.photos"
                    :key="photo.src"
                    data-frame
                    class="relative h-full shrink-0 overflow-hidden"
                    :style="[
                        { aspectRatio: `${photo.width} / ${photo.height}` },
                        order === 0 && carriedFirst,
                    ]"
                >
                    <GenresPhoto
                        :photo
                        :sizes="PHOTO_SIZES.fullBleed"
                        data-parallax
                        class="absolute inset-0 size-full object-cover"
                    />
                </figure>
            </div>
        </section>

        <NuxtLink
            :to="back"
            data-theme="default"
            class="fixed bottom-m left-m z-m flex h-11 items-center text-m text-default mix-blend-difference"
        >
            [ {{ $t("project.back", { genre: $t(`menu.${name}`) }) }} ]
        </NuxtLink>
    </div>
</template>

<script setup lang="ts">
const route = useRoute("genre-project");
const name = String(route.params.genre);

if (!isGenre(name)) throw createError({ status: 404, fatal: import.meta.client });

const genre = await useGenre(name);

const project = computed(() =>
    genre.value.projects.find(({ slug }) => slug === route.params.project),
);

if (!project.value) throw createError({ status: 404, fatal: import.meta.client });

const { runwayStyle } = useFilmstrip(() => project.value?.photos ?? []);
const carried = useCarriedCover();
const carriedFirst = computed(() => carriedStyle(route.path, carried.value));

const back = `/${name}`;
useStripExit(back);
</script>
