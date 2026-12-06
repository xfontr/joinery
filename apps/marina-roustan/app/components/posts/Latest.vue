<template>
    <section class="bg-muted py-24 md:py-32">
        <div class="site-wrap">
            <BaseSectionHead
                :title="$t('latest.title')"
                :to="$localePath('posts')"
                :more="$t('latest.all')"
            />

            <ul class="border-b border-default">
                <li v-for="post in rows" :key="post.path" :lang="post.lang ?? 'es'">
                    <ULink
                        raw
                        :to="post.path"
                        class="group grid gap-x-8 gap-y-1 border-t border-default py-5 text-highlighted md:grid-cols-[6rem_1fr] md:items-baseline"
                    >
                        <span class="text-base/copy text-muted">{{ post.year }}</span>
                        <span class="text-row underline-offset-[0.2em] group-hover:underline">
                            {{ post.title }}
                        </span>
                    </ULink>
                </li>
            </ul>
        </div>
    </section>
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
