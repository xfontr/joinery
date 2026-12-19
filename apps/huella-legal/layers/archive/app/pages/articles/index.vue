<template>
    <div v-if="listing">
        <BasePageIntro :breadcrumbs="[{ label: $t('publications.title') }]">
            <BasePageHeading
                :kicker="$t('publications.kicker', { count: archiveTotal }, archiveTotal)"
                :title="$t('publications.title')"
                :lead
            />
            <template #aside>
                <SearchForm
                    v-model="search"
                    :action="$router.resolve({ name: 'publications' }).href"
                    :label="$t('archiveSearch.label')"
                    :placeholder="$t('archiveSearch.placeholder')"
                />
            </template>
        </BasePageIntro>
        <ArchiveLayout>
            <template #main>
                <ArchiveResults
                    v-model:sort="sort"
                    :listing
                    :to="pageLink"
                    :format-pills
                    :pending="status === 'pending'"
                    :query="search"
                />
            </template>
            <template #aside>
                <ArchiveSubjects
                    :title="$t('publications.subjects')"
                    :subjects="listing.subjects"
                />
            </template>
        </ArchiveLayout>
        <NewsletterBand />
    </div>
</template>

<script setup lang="ts">
definePageMeta({ name: "publications", path: "/publicaciones/" });

const { t } = useI18n();

const { listing, status, sort, search, archiveTotal, formatPills, pageLink } =
    await useArticleListing();

const lead = computed<string>(() => t("publications.lead"));

useSeoMeta({ title: () => t("publications.title"), description: lead });
</script>
