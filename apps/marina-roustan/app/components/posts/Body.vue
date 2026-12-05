<template>
    <UContainer as="article" class="flex max-w-3xl flex-col gap-6 py-12 md:py-20" :lang="post.lang">
        <ULink
            to="/publicaciones/"
            class="inline-flex min-h-11 items-center self-start font-semibold text-primary"
        >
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
            :width="post.imageWidth"
            :height="post.imageHeight"
            sizes="100vw md:768px"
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

const date = computed(() => formatDate(props.post.date));
</script>
