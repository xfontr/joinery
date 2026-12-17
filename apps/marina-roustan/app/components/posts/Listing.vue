<template>
    <div>
        <BasePageIntro :title="$t('publications.title')" :lead="$t('publications.lead')" />
        <div class="site-wrap flex flex-col gap-12 py-14 min-[900px]:py-20">
            <PostsEntries :posts />
            <UPagination
                v-if="total > PER_PAGE"
                :page
                :total
                :items-per-page="PER_PAGE"
                :to="pageLink"
                :aria-label="$t('publications.pages')"
                class="self-center"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
interface Props {
    page: number;
}

const props = defineProps<Props>();

const PER_PAGE = 9;

const { t } = useI18n();
const localePath = useLocalePath();

const { data } = await useAsyncData(
    () => `posts-${props.page}`,
    async () => {
        const [total, rows] = await Promise.all([
            queryCollection("posts").count(),
            queryCollection("posts")
                .select(...POST_SUMMARY_FIELDS)
                .order("date", "DESC")
                .skip((props.page - 1) * PER_PAGE)
                .limit(PER_PAGE)
                .all(),
        ]);
        return { total, posts: rows.map(toPostSummary) };
    },
);

if (!data.value?.posts.length) {
    throw createError({ status: 404, fatal: import.meta.client });
}

const total = computed(() => data.value?.total ?? 0);
const posts = computed(() => data.value?.posts ?? []);

const pageLink = (target: number) =>
    target === 1
        ? localePath("posts")
        : localePath({ name: "posts-page", params: { page: String(target) } });

useSeoMeta({
    title: () => {
        const { page } = props;
        const title = page === 1 ? t("publications.title") : t("publications.pageTitle", { page });
        return `${title} - ${t("site.name")}`;
    },
    description: t("publications.lead"),
});
</script>
