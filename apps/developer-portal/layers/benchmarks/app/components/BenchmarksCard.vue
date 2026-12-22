<template>
    <UCard
        :as="NuxtLink"
        :to="`/benchmarks/${benchmark.id}`"
        variant="link"
        class="flex flex-col"
        :ui="{ body: 'flex flex-col gap-2' }"
    >
        <template #header>
            <img
                :src="screenshot"
                :alt="$t('benchmarksCard.screenshot', { title: benchmark.title })"
                loading="lazy"
                class="aspect-video w-full border-b border-default object-cover object-top"
            />
        </template>
        <div class="flex items-center gap-2">
            <span class="flex-1 truncate font-medium">{{ benchmark.title }}</span>
            <StatusPill v-if="verdict" :label="verdict.label" :tone="verdict.tone" />
        </div>
        <span v-if="kind" class="text-xs text-dimmed">{{ kind }}</span>
        <p class="line-clamp-3 text-sm text-muted">{{ benchmark.description }}</p>
    </UCard>
</template>

<script setup lang="ts">
import { screenshotOf } from "#layers/benchmarks/shared/benchmarks.ts";
import type { Benchmark } from "#layers/benchmarks/shared/types/Benchmark.ts";

interface Props {
    benchmark: Benchmark;
}

const { benchmark } = defineProps<Props>();

const NuxtLink = resolveComponent("NuxtLink");

const screenshot = computed(() => embedUrl(screenshotOf(benchmark)));
const { t } = useI18n();

const verdict = computed(() =>
    benchmark.verdict
        ? {
              label: t(`benchmarks.verdict.${benchmark.verdict}`),
              tone: benchmarkVerdictTone(benchmark.verdict),
          }
        : null,
);

const kind = computed(() => (benchmark.kind ? benchmarkKindLabel(benchmark.kind) : null));
</script>
