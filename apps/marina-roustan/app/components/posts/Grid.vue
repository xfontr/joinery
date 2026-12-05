<template>
    <ul class="grid gap-10 min-[700px]:grid-cols-2 min-[1000px]:grid-cols-3">
        <li v-for="post in posts" :key="post.path">
            <PostsCard :post />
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
