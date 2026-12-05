<template>
    <div class="text-lg/7.25">
        <section :class="sheet">
            <h2 :class="heading">{{ $t("cv.work") }}</h2>
            <ul class="grid gap-7 min-[700px]:grid-cols-2 min-[700px]:gap-x-10 min-[700px]:gap-y-8">
                <li
                    v-for="item in work"
                    :key="item.title"
                    class="border-t-[1.5px] border-inverted pt-4"
                >
                    <h3 class="mb-1.5 text-card/6.5">{{ item.title }}</h3>
                    <p class="text-muted">{{ item.text }}</p>
                </li>
            </ul>
        </section>

        <section class="bg-muted">
            <div :class="sheet">
                <h2 :class="heading">{{ $t("cv.education") }}</h2>
                <AboutYearRows :rows="education" />
            </div>
        </section>

        <section :class="sheet">
            <h2 :class="heading">{{ $t("cv.publications") }}</h2>
            <AboutYearRows :rows="publications" />
            <p class="mt-4 text-base text-muted min-[900px]:col-start-2">{{ memberships }}</p>
        </section>

        <section class="bg-muted">
            <div :class="sheet">
                <h2 :class="heading">{{ $t("cv.full") }}</h2>
                <div>
                    <p class="mb-5 max-w-136">{{ $t("cv.fullLead") }}</p>
                    <a
                        :href="cvUrl"
                        target="_blank"
                        rel="noopener"
                        class="inline-flex min-h-11 items-center rounded-full px-6 py-2.5 leading-6 font-semibold text-highlighted ring-[1.5px] ring-inverted ring-inset hover:bg-inverted/5"
                    >
                        {{ $t("cv.download") }}
                        <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                    </a>
                </div>
            </div>
        </section>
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

const sheet =
    "mx-auto grid max-w-300 gap-6 px-5 py-18 min-[900px]:grid-cols-[16rem_minmax(0,46rem)] min-[900px]:gap-16 min-[900px]:px-10 min-[900px]:py-24";
const heading =
    "mb-4 text-3xl leading-8.5 lg:text-4xl lg:leading-10.5 xl:text-h3-lg xl:leading-11.5";
</script>
