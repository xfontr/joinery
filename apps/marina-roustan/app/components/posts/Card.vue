<template>
    <NuxtLink :to="post.path" :lang="post.lang" class="group flex flex-col gap-1.5">
        <span class="mb-2.5 block aspect-3/2 overflow-hidden rounded-xl bg-muted">
            <NuxtImg
                v-if="post.image"
                :src="post.image"
                width="360"
                height="240"
                fit="cover"
                sizes="100vw sm:50vw lg:360px"
                format="webp"
                quality="60"
                alt=""
                loading="lazy"
                class="size-full object-cover"
            />
        </span>
        <span class="text-fine/copy text-muted">
            <time :datetime="post.date">{{ date }}</time>
            <template v-if="post.lang === 'en'"> · {{ $t("posts.english") }}</template>
        </span>
        <span class="text-item text-highlighted underline-offset-[0.2em] group-hover:underline">
            {{ post.title }}
        </span>
        <span v-if="post.description" class="line-clamp-3 text-base/copy text-muted">
            {{ post.description }}
        </span>
    </NuxtLink>
</template>

<script setup lang="ts">
interface PostSummary {
    path: string;
    title: string;
    date: string;
    description?: string;
    image?: string;
    /** Set on a post written in another language than the site's Spanish. */
    lang?: string;
}

interface Props {
    post: PostSummary;
}

const props = defineProps<Props>();

const date = computed(() => formatDate(props.post.date));
</script>
