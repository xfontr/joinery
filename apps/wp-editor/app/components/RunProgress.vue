<template>
    <UPageCard variant="subtle" class="shrink-0">
        <div class="flex flex-col gap-3">
            <div class="flex items-baseline justify-between gap-4">
                <p class="font-semibold">{{ name }}</p>
                <p class="text-sm text-muted tabular-nums">
                    {{
                        report?.total === undefined
                            ? $t("run.starting")
                            : `${done} / ${report.total}`
                    }}
                </p>
            </div>

            <UProgress :model-value="report?.total ? done : null" :max="report?.total" />

            <p v-if="report?.current" class="truncate text-sm">
                <span class="text-muted">{{ doing }}</span>
                {{ report.current }}<template v-if="currentTitle"> · {{ currentTitle }}</template>
            </p>
            <p v-else-if="report" class="text-sm text-muted">{{ $t("run.pausing") }}</p>

            <div class="flex flex-wrap gap-2">
                <UBadge
                    v-for="count in counts"
                    :key="count.label"
                    :color="count.color"
                    variant="subtle"
                    :label="$t('run.count', { label: count.label, count: count.n })"
                />
            </div>
        </div>
    </UPageCard>
</template>

<script setup lang="ts">
import type { RunReport } from "#shared/types/RunReport.ts";

interface Props {
    kind: RunReport["kind"];
    /** Null until the first progress save is read back. */
    report: RunReport | null;
    currentTitle?: string;
}

const props = defineProps<Props>();

const { t } = useI18n();

const name = computed(() => runText(t, props.kind, "name"));
const doing = computed(() => runText(t, props.kind, "doing"));

const done = computed(() => {
    const { ok = [], refused = [], failed = [] } = props.report ?? {};

    return ok.length + refused.length + failed.length;
});

const counts = computed(() => {
    const { ok = [], refused = [], failed = [] } = props.report ?? {};

    return [
        {
            label: runText(t, props.kind, "ok"),
            color: "success",
            n: ok.length,
        },
        { label: t("run.refused"), color: "warning", n: refused.length },
        { label: t("run.failed"), color: "error", n: failed.length },
    ] as const;
});
</script>
