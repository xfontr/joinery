<template>
    <div>
        <UPageSection :title="$t('cv.work')" :ui="sheet">
            <ul class="grid gap-4 md:grid-cols-2">
                <li
                    v-for="item in work"
                    :key="item.title"
                    class="flex flex-col gap-2 border-t border-default pt-5"
                >
                    <h3 class="text-xl">{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                </li>
            </ul>
        </UPageSection>

        <UPageSection :title="$t('cv.education')" class="bg-muted" :ui="sheet">
            <AboutYearRows :rows="education" />
        </UPageSection>

        <UPageSection :title="$t('cv.publications')" :ui="sheet">
            <AboutYearRows :rows="publications" />
            <p class="text-muted">{{ memberships }}</p>
        </UPageSection>

        <UPageSection :title="$t('cv.full')" class="bg-muted" :ui="sheet">
            <div class="flex flex-col items-start gap-6">
                <p class="max-w-xl text-lg">
                    {{ $t("cv.fullLead") }}
                </p>
                <UButton
                    :to="cvUrl"
                    external
                    target="_blank"
                    color="neutral"
                    variant="outline"
                    size="xl"
                    :label="$t('cv.download')"
                >
                    <template #trailing>
                        <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                    </template>
                </UButton>
            </div>
        </UPageSection>
    </div>
</template>

<script setup lang="ts">
interface Work {
    title: string;
    text: string;
}

interface YearRow {
    year: string;
    text: string;
}

interface Props {
    work: Work[];
    education: YearRow[];
    publications: YearRow[];
    memberships: string;
    cvUrl: string;
}

defineProps<Props>();

const sheet = { container: "lg:grid lg:grid-cols-[1fr_2fr] lg:items-start", title: "text-left" };
</script>
