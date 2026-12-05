<template>
    <UContainer as="article" class="flex max-w-3xl flex-col gap-6 py-12 md:py-20" :lang="post.lang">
        <ULink to="/publicaciones/" class="self-start font-semibold text-primary">
            <span aria-hidden="true">←</span> {{ $t("posts.back") }}
        </ULink>
        <h1 class="text-4xl/tight md:text-5xl/tight">{{ post.title }}</h1>
        <I18nT scope="global" keypath="posts.byline" tag="p" class="text-muted">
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
            class="h-auto w-full rounded-lg"
        />
        <ContentRenderer :value="post" class="text-lg" />
    </UContainer>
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
