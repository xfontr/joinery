<template>
    <UPageSection class="bg-muted">
        <template #title>
            <span class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                {{ $t("latest.title") }}
                <ULink
                    to="/publicaciones/"
                    class="inline-flex min-h-11 items-center text-lg font-normal text-primary"
                >
                    {{ $t("latest.all") }} <span aria-hidden="true">→</span>
                </ULink>
            </span>
        </template>

        <ul class="border-b border-default">
            <li v-for="post in rows" :key="post.path" :lang="post.lang">
                <ULink
                    :to="post.path"
                    class="group grid gap-x-8 gap-y-1 border-t border-default py-5 md:grid-cols-[6rem_1fr] md:items-baseline"
                >
                    <span class="text-muted">{{ post.year }}</span>
                    <span
                        class="text-xl text-highlighted underline-offset-4 group-hover:underline md:text-2xl"
                    >
                        {{ post.title }}
                    </span>
                </ULink>
            </li>
        </ul>
    </UPageSection>
</template>

<script setup lang="ts">
interface PostRow {
    path: string;
    title: string;
    date: string;
    lang?: string;
}

interface Props {
    posts: PostRow[];
}

const props = defineProps<Props>();

const rows = computed(() => props.posts.map((post) => ({ ...post, year: post.date.slice(0, 4) })));
</script>
