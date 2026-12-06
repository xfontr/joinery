<template>
    <NuxtLink
        :to="post.path"
        :lang="post.lang ?? 'es'"
        class="group grid gap-x-10 gap-y-3 border-t border-default py-8 md:grid-cols-[11rem_minmax(0,1fr)] md:py-10"
    >
        <span
            class="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-col md:items-start md:pt-1"
        >
            <time :datetime="post.date" class="text-fine/copy text-muted">{{ date }}</time>
            <PostsLanguageFlag :lang="post.lang ?? 'es'" />
        </span>
        <span class="flex max-w-3xl flex-col gap-3">
            <span
                class="text-service text-pretty text-highlighted underline-offset-[0.2em] group-hover:underline"
            >
                {{ post.title }}
            </span>
            <span v-if="post.description" class="line-clamp-2 text-base/copy text-muted">
                {{ post.description }}
            </span>
        </span>
    </NuxtLink>
</template>

<script setup lang="ts">
interface PostSummary {
    path: string;
    title: string;
    date: string;
    description?: string;
    /** Set on a post written in another language than Spanish. */
    lang?: string;
}

interface Props {
    post: PostSummary;
}

const props = defineProps<Props>();

const { locale } = useI18n();

const date = computed(() => formatDate(props.post.date, locale.value));
</script>
