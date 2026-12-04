<template>
    <UBlogPosts>
        <PostsCard v-for="post in posts" :key="post.path" :post />
    </UBlogPosts>
</template>

<script setup lang="ts">
import type { PostSummary } from "~/utils/postSummary";

interface Props {
    posts: PostSummary[];
}

defineProps<Props>();
</script>
