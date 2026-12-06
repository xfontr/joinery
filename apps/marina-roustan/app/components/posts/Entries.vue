<template>
    <ul class="border-b border-default">
        <li v-for="post in posts" :key="post.path">
            <PostsEntry :post />
        </li>
    </ul>
</template>

<script setup lang="ts">
import type { PostSummary } from "~/utils/postSummary";

interface Props {
    posts: PostSummary[];
}

defineProps<Props>();
</script>
