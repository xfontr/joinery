<template>
    <UBlogPost
        :to="post.path"
        :title="post.title"
        :description="post.description"
        :image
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
    eager?: boolean;
}

const props = defineProps<Props>();

const date = computed(() => formatDate(props.post.date));

const image = computed(() =>
    props.post.image
        ? {
              src: props.post.image,
              width: 384,
              height: 216,
              fit: "cover",
              modifiers: { position: "top" },
              sizes: "100vw md:50vw lg:384px",
              format: "webp",
              quality: 60,
              loading: props.eager ? ("eager" as const) : ("lazy" as const),
          }
        : undefined,
);
</script>
