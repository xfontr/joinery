<template>
    <div class="flex flex-col gap-4">
        <p class="text-sm text-muted">{{ heading }}</p>

        <div class="flex flex-wrap gap-2">
            <UBadge
                v-for="section in sections"
                :key="section.label"
                :color="section.color"
                variant="subtle"
                :label="$t('run.count', { label: section.label, count: section.entries.length })"
            />
        </div>

        <UAlert
            v-if="report.stopped"
            color="error"
            variant="subtle"
            icon="i-lucide-octagon-x"
            :title="$t('run.stopped.title')"
            :description="
                $t('run.stopped.description', {
                    reason: report.stopped,
                    retried,
                })
            "
        />

        <UAlert
            v-if="report.incomplete"
            color="warning"
            variant="subtle"
            icon="i-lucide-circle-pause"
            :title="$t('run.unfinished.title')"
            :description="$t('run.unfinished.description')"
        />

        <UAlert
            v-if="report.blocker"
            color="neutral"
            variant="subtle"
            icon="i-lucide-lock"
            :title="$t('run.blocked')"
            :description="report.blocker"
        />

        <template v-for="section in sections" :key="section.label">
            <section v-if="section.entries.length > 0">
                <h3 class="mb-1 text-sm font-semibold">{{ section.label }}</h3>
                <ul class="divide-y divide-default rounded-md border border-default text-sm">
                    <li
                        v-for="entry in section.entries"
                        :key="entry.key"
                        class="flex gap-3 px-3 py-1.5"
                    >
                        <UButton
                            :label="entry.key"
                            variant="link"
                            size="xs"
                            class="shrink-0 p-0"
                            @click="emit('select', entry.key)"
                        />
                        <span class="text-muted">{{ entry.reason }}</span>
                    </li>
                </ul>
            </section>
        </template>
    </div>
</template>

<script setup lang="ts">
import type { BadgeProps } from "@nuxt/ui";
import type { ItemKey } from "#shared/types/ItemKey.ts";
import type { RunReport } from "#shared/types/RunReport.ts";

interface Props {
    report: RunReport;
}

const props = defineProps<Props>();
const emit = defineEmits<{ select: [key: ItemKey] }>();

const { t } = useI18n();

const retried = computed(() => runText(t, props.report.kind, "retried"));

const heading = computed(() =>
    t("run.at", {
        name: runLabel(t, props.report),
        at: new Date(props.report.at).toLocaleString(),
    }),
);

const sections = computed(() => {
    const { kind, ok, refused, failed, warnings } = props.report;
    const okLabel = runText(t, kind, "ok");

    return [
        { label: t("run.failed"), color: "error", entries: failed },
        { label: t("run.refused"), color: "warning", entries: refused },
        { label: t("run.warnings"), color: "info", entries: warnings },
        { label: okLabel, color: "success", entries: ok.map((key) => ({ key, reason: "" })) },
    ] satisfies { label: string; color: BadgeProps["color"]; entries: unknown[] }[];
});
</script>
