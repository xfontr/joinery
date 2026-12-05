<template>
    <UBlogPosts>
        <PostsCard
            v-for="(post, index) in posts"
            :key="post.path"
            :post
            :eager="eager && index < EAGER"
        />
    </UBlogPosts>
</template>

<script setup lang="ts">
import type { PostSummary } from "~/utils/postSummary";

defineProps<Props>();

const EAGER = 1;

interface Props {
    posts: PostSummary[];
    eager?: boolean;
}
</script>
