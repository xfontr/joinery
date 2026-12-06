<template>
    <article :lang="post.lang ?? 'es'">
        <header class="bg-muted pt-8 pb-14 min-[56.25rem]:pt-12 min-[56.25rem]:pb-20">
            <div class="site-wrap grid items-end gap-12 md:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                    <ULink
                        :to="$localePath('posts')"
                        class="mb-6 flex min-h-11 w-fit items-center gap-1.5 font-semibold text-highlighted hover:underline"
                    >
                        <span aria-hidden="true">←</span> {{ $t("posts.back") }}
                    </ULink>
                    <h1 class="max-w-4xl text-page text-balance">{{ post.title }}</h1>
                    <p
                        class="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-base/copy text-muted"
                    >
                        <I18nT scope="global" keypath="posts.byline" tag="span">
                            <template #date>
                                <time :datetime="post.date">{{ date }}</time>
                            </template>
                        </I18nT>
                        <PostsLanguageFlag :lang="post.lang ?? 'es'" />
                    </p>
                </div>
                <NuxtImg
                    v-if="post.image"
                    :src="post.image"
                    width="288"
                    height="216"
                    fit="cover"
                    densities="x1"
                    format="webp"
                    quality="60"
                    alt=""
                    class="hidden aspect-4/3 w-72 rounded-xl object-cover md:block"
                />
            </div>
        </header>

        <div
            class="site-wrap grid gap-14 py-14 md:py-20 lg:grid-cols-[minmax(0,42rem)_16rem] lg:justify-between"
        >
            <PageProse :value="post" />
            <aside
                class="border-t border-default pt-8 lg:sticky lg:top-10 lg:self-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
            >
                <p class="text-label font-semibold tracking-label text-muted uppercase">
                    {{ $t("posts.author") }}
                </p>
                <p class="mt-3 text-item text-highlighted">{{ $t("site.name") }}</p>
                <p class="mt-2 text-fine/copy text-muted">
                    {{ $t("site.role") }}. {{ $t("site.credentials") }}
                </p>
                <div
                    class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 lg:flex-col lg:items-start"
                >
                    <BaseCta :to="$localePath(site.contactPage)">{{
                        $t("actions.appointment")
                    }}</BaseCta>
                    <BaseMore :to="$localePath('about')">{{ $t("nav.about") }}</BaseMore>
                </div>
            </aside>
        </div>
    </article>
</template>

<script setup lang="ts">
import type { PostsCollectionItem } from "@nuxt/content";

interface Props {
    post: PostsCollectionItem;
}

const props = defineProps<Props>();

const { site } = useAppConfig();
const { locale } = useI18n();

const date = computed(() => formatDate(props.post.date, locale.value));
</script>
