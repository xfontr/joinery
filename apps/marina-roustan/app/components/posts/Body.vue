<template>
    <article :lang="post.lang" class="mx-auto max-w-196 px-5 pt-12 pb-20 min-[900px]:px-10">
        <ULink
            to="/publicaciones/"
            class="mb-4.5 flex min-h-11 w-fit items-center gap-1 text-lg font-semibold text-highlighted hover:underline"
        >
            <span aria-hidden="true">←</span> {{ $t("posts.back") }}
        </ULink>
        <h1 class="text-3xl/9 md:text-4xl/10 lg:text-5xl/13.5">
            {{ post.title }}
        </h1>
        <I18nT scope="global" keypath="posts.byline" tag="p" class="mt-4 text-base/6.5 text-muted">
            <template #date>
                <time :datetime="post.date">{{ date }}</time>
            </template>
        </I18nT>
        <NuxtImg
            v-if="post.image"
            :src="post.image"
            :width="image.width"
            :height="image.height"
            densities="x1"
            format="webp"
            fetchpriority="high"
            quality="50"
            alt=""
            class="mt-8 block h-auto w-full rounded-xl"
        />
        <PageProse :value="post" class="mt-8" />
    </article>
</template>

<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

interface Props {
    post: PostsCollectionItem;
}

const props = defineProps<Props>();

const MAX_WIDTH = 768;

const image = computed(() => {
    const { imageWidth, imageHeight } = props.post;
    if (!imageWidth || !imageHeight) return {};
    const width = Math.min(imageWidth, MAX_WIDTH);
    return { width, height: Math.round((imageHeight * width) / imageWidth) };
});

const date = computed(() => formatDate(props.post.date));
</script>
