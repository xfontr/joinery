<template>
    <UBlogPost
        :to="post.path"
        :title="post.title"
        :description="post.description"
        :image="post.image"
        :date
        :badge="
            post.lang === 'en'
                ? { label: $t('posts.english'), color: 'neutral', variant: 'subtle' }
                : undefined
        "
        :lang="post.lang"
        variant="naked"
    />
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
