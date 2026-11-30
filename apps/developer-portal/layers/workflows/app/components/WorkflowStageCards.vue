<template>
    <section :id="`stage-${stage.id}`" class="flex flex-col gap-4">
        <header class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 class="flex items-center gap-2 text-2xl font-bold">
                <span class="size-3 rounded-xs" :style="{ background: color }" aria-hidden="true" />
                {{ stage.title }}
            </h2>
            <p class="text-sm text-muted tabular-nums">
                {{
                    $t("workflowStageCards.progress", {
                        done: stage.progress.done,
                        total: stage.progress.total,
                        points: pointsText,
                    })
                }}
            </p>
        </header>

        <ul class="cards grid gap-4">
            <li
                v-for="({ capability, tint, points, summary, dots }, order) in cards"
                :id="`block-${capability.id}`"
                :key="capability.id"
                class="flex scroll-mt-24"
                :style="{ '--order': order }"
            >
                <button
                    type="button"
                    class="flex flex-1 flex-col gap-1 border bg-default px-4 py-3 text-left transition-colors hover:bg-elevated"
                    :class="[
                        capability.id === selected ? 'border-inverted' : 'border-default',
                        activity && 'min-h-24',
                    ]"
                    :style="{ '--state': tint }"
                    :aria-pressed="capability.id === selected"
                    @click="emit('select', capability.id)"
                >
                    <span
                        class="flex items-start gap-1.5 text-sm/tight font-semibold text-highlighted"
                    >
                        <UIcon
                            v-if="kindIcons[capability.id]"
                            :name="kindIcons[capability.id]!"
                            class="mt-px size-3.5 shrink-0 text-dimmed"
                        />
                        {{ capability.title }}
                    </span>
                    <span class="flex items-center gap-1.5 text-xs">
                        <span class="font-semibold text-(--state)">
                            {{ $t(`workflows.capabilityState.${capability.state}`) }}
                        </span>
                        <span v-if="capability.points.total > 0" class="text-muted tabular-nums">
                            ·
                            {{
                                $t("workflowStageCards.points", {
                                    points,
                                })
                            }}
                        </span>
                    </span>
                    <span
                        v-if="capability.issues.length > 0 || activityOf[capability.id]?.weeks"
                        class="mt-auto flex flex-wrap items-end gap-1.5 pt-2"
                    >
                        <span v-if="capability.issues.length > 0" class="sr-only">{{
                            summary
                        }}</span>
                        <span
                            v-if="capability.issues.length > 0"
                            aria-hidden="true"
                            class="gap-1.5"
                            :class="
                                capability.issues.length > TWO_ROWS_FROM &&
                                activityOf[capability.id]?.weeks
                                    ? 'grid grid-flow-col grid-rows-2'
                                    : 'flex flex-wrap'
                            "
                        >
                            <span
                                v-for="{ issue, status, dotColor } in dots"
                                :key="issue.number"
                                class="size-2.5 rounded-xs"
                                :style="{ background: dotColor }"
                                :title="
                                    $t('workflowStageCards.dot', {
                                        number: issue.number,
                                        title: issue.title,
                                        status: $t(`workflows.ticketStatus.${status}`),
                                    })
                                "
                            />
                        </span>
                        <WorkflowActivitySpark
                            v-if="activityOf[capability.id]?.weeks"
                            :weeks="activityOf[capability.id]!.weeks!"
                            :peak="activityPeak"
                            :label="activityOf[capability.id]!.label"
                            class="ml-auto"
                            :style="{ color }"
                        />
                    </span>
                </button>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import type { CapabilityActivity } from "#layers/workflows/app/utils/workflowActivity.ts";
import {
    formatPoints,
    ticketStatus,
    type SnapshotIssue,
    type StageView,
} from "#layers/workflows/shared/workflows.ts";

interface Props {
    stage: StageView;
    /** The stage's place in the template, which picks its colour. */
    index: number;
    selected?: string | null;
    /** Keyed by capability id; absent when no commit names any of the project's tickets. */
    activity?: Record<string, CapabilityActivity> | null;
    /** The busiest week any capability had, so every card's line shares one scale. */
    activityPeak?: number;
}

const { stage, index, selected = null, activity = null, activityPeak = 1 } = defineProps<Props>();
const emit = defineEmits<{ select: [capability: string] }>();

/** Past this many tickets the dots stack in two rows, so an activity line keeps their row. */
const TWO_ROWS_FROM = 5;

const { t } = useI18n();

const color = computed(() => stageColor(index));
const pointsText = computed(() =>
    t("workflowStageCards.stagePoints", {
        done: formatPoints(stage.points.done),
        total: formatPoints(stage.points.total),
    }),
);

/** The dots' colours as words, so their meaning isn't left to hovering each one. */
const ticketSummary = (issues: SnapshotIssue[]): string => {
    const counts = new Map<string, number>();
    for (const issue of issues) {
        const label = t(`workflows.ticketStatus.${ticketStatus(issue)}`);
        counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts]
        .map(([label, count]) =>
            t("workflowStageCards.summary", { count, status: label.toLocaleLowerCase() }),
        )
        .join(", ");
};

/** A switched-off block isn't part of this project, so it has no card. */
const shown = computed(() => stage.capabilities.filter(({ state }) => state !== "off"));

const cards = computed(() =>
    shown.value.map((capability) => ({
        capability,
        tint: capabilityColor(capability.state),
        points: formatPoints(capability.points.total),
        summary: ticketSummary(capability.issues),
        dots: capability.issues.map((issue) => {
            const status = ticketStatus(issue);

            return { issue, status, dotColor: stateColor(status) };
        }),
    })),
);

const kindIcons = computed(() =>
    Object.fromEntries(shown.value.map(({ id, kind }) => [id, blockKindIcon(kind)])),
);

/** Only a capability with tickets gets a line, so an unstarted one stays quiet. */
const activityOf = computed(() =>
    Object.fromEntries(
        shown.value.flatMap((capability) => {
            const found = activity?.[capability.id];
            if (!found || capability.issues.length === 0) return [];

            return [
                [
                    capability.id,
                    {
                        weeks: found.days > 0 ? found.weeks : null,
                        label: t("workflowStageCards.activity", {
                            days: found.days,
                            day: found.lastDay ? calendarDay(found.lastDay) : t("common.never"),
                        }),
                    },
                ],
            ];
        }),
    ),
);
</script>

<style scoped>
.cards {
    grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
}

@media (prefers-reduced-motion: no-preference) {
    .cards > li {
        animation: settle 0.35s ease-out calc(var(--order) * 20ms) backwards;
    }
}

/* An identical animation under a new name restarts, so the cards settle each time the pane joins
   or leaves the layout, which only happens where it sits beside the board. */
@media (min-width: 80rem) and (prefers-reduced-motion: no-preference) {
    :root:has([data-pane]:not([data-floating])) .cards > li {
        animation-name: settle-beside-pane;
    }
}

@keyframes settle {
    from {
        opacity: 0.25;
        transform: scale(0.96);
    }
}

@keyframes settle-beside-pane {
    from {
        opacity: 0.25;
        transform: scale(0.96);
    }
}
</style>
