<template>
    <div ref="runway" data-runway class="absolute top-0 left-0 w-full" :style="runwayStyle">
        <section
            :aria-label="project.title"
            class="w-full wide:sticky wide:top-0 wide:h-screen wide:overflow-hidden"
        >
            <h1 class="sr-only">{{ project.title }}</h1>
            <div ref="track" class="flex flex-col gap-s wide:h-full wide:w-max wide:flex-row">
                <figure
                    v-for="{ photo, style, sizes, priority, loading } in frames"
                    :key="photo.src"
                    data-frame
                    class="relative w-full overflow-hidden wide:h-full wide:w-auto wide:shrink-0"
                    :style
                >
                    <GenresPhoto
                        :photo
                        :sizes
                        :fetchpriority="priority"
                        :loading
                        placeholder
                        data-parallax
                        class="absolute inset-0 size-full object-cover"
                    />
                </figure>
            </div>
        </section>

        <slot />
    </div>
</template>

<script setup lang="ts">
import type { Project } from "#layers/genres/shared/types/Project";

const { project } = defineProps<Props>();

interface Props {
    project: Project;
}

// Fills the first screen; the browser loads each later frame as the strip nears it
const EAGER_FRAMES = 3;

const route = useRoute();

const { runwayStyle } = useFilmstrip(
    useTemplateRef("runway"),
    useTemplateRef("track"),
    () => project.photos,
);
const carried = useCarriedCover();

const frames = computed(() =>
    project.photos.map((photo, order) => ({
        photo,
        sizes: filmstripSizes(photo),
        priority: order === 0 ? "high" : "low",
        loading: order < EAGER_FRAMES ? "eager" : "lazy",
        style: {
            aspectRatio: `${photo.width} / ${photo.height}`,
            ...(order === 0 ? carriedStyle(route.path, carried.value) : undefined),
        },
    })),
);
</script>

<style scoped>
@reference "../../../design/app/assets/main.css";

[data-runway] {
    @variant wide {
        height: var(--runway);
    }
}
</style>
