<template>
    <Teleport to="body" :disabled="!expanded">
        <FocusScope
            as-child
            loop
            :trapped="expanded"
            @mount-auto-focus.prevent
            @unmount-auto-focus.prevent
        >
            <div
                :class="expanded ? 'fixed inset-0 z-50' : 'contents'"
                :role="expanded ? 'dialog' : undefined"
                :aria-modal="expanded || undefined"
                :aria-label="expanded ? $t('workflowGraph.label') : undefined"
            >
                <div
                    ref="viewport"
                    v-bind="$attrs"
                    class="group touch-none overflow-hidden bg-default select-none"
                    :class="[
                        expanded ? 'fixed inset-0 z-50 rounded-none' : 'relative h-144 rounded-xl',
                        expanded && $slots.aside && 'xl:right-88',
                        dragging ? 'cursor-grabbing' : 'cursor-grab',
                    ]"
                    @pointerdown="press"
                    @pointermove="move"
                    @pointerup="release"
                    @pointercancel="release"
                    @click="clickMap"
                    @keydown="keydownMap"
                    @wheel="wheel($event, expanded)"
                >
                    <div
                        class="absolute top-0 left-0 origin-top-left"
                        :class="{ 'transition-transform duration-500 ease-out': easing }"
                        :style="{
                            width: `${layout.width}px`,
                            height: `${layout.height}px`,
                            transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.k})`,
                        }"
                    >
                        <svg
                            class="absolute inset-0 overflow-visible"
                            :width="layout.width"
                            :height="layout.height"
                            aria-hidden="true"
                        >
                            <defs>
                                <marker
                                    v-for="tone in edgeTones"
                                    :id="`arrow-${tone}-${uid}`"
                                    :key="tone"
                                    viewBox="0 0 10 10"
                                    refX="9"
                                    refY="5"
                                    markerWidth="7"
                                    markerHeight="7"
                                    orient="auto-start-reverse"
                                >
                                    <path d="M0,0 L10,5 L0,10 z" :fill="tones[tone].stroke" />
                                </marker>
                            </defs>
                            <path
                                v-for="edge in orderedEdges"
                                :key="edge.key"
                                :d="edge.path"
                                fill="none"
                                :stroke="tones[edge.tone].stroke"
                                :stroke-width="tones[edge.tone].width"
                                :opacity="tones[edge.tone].opacity"
                                :marker-end="`url(#arrow-${edge.tone}-${uid})`"
                            />
                        </svg>

                        <div
                            v-for="node in nodes"
                            :key="node.id"
                            class="absolute flex transition"
                            :class="relation[node.id] === undefined && 'opacity-25 grayscale'"
                            :style="{
                                left: `${node.x}px`,
                                top: `${node.y}px`,
                                width: `${NODE_WIDTH}px`,
                                height: `${NODE_HEIGHT}px`,
                                '--state': node.stateColor,
                            }"
                        >
                            <button
                                type="button"
                                class="relative flex flex-1 flex-col justify-center gap-0.5 overflow-hidden rounded-xl border bg-default py-2 pr-3 pl-4 text-left"
                                :class="
                                    node.id === selected
                                        ? 'border-inverted ring-2 ring-inverted'
                                        : 'border-(--state)'
                                "
                                :aria-pressed="node.id === selected"
                                :aria-label="
                                    $t('workflowGraph.node', {
                                        title: node.capability.title,
                                        state: $t(
                                            `workflows.capabilityState.${node.capability.state}`,
                                        ),
                                    })
                                "
                                @click="click(node.id)"
                            >
                                <span
                                    class="absolute inset-y-0 left-0 w-1.5"
                                    :style="{ background: stageColors[node.capability.stage] }"
                                    aria-hidden="true"
                                />
                                <span
                                    class="flex items-center gap-1 truncate text-xs/tight font-semibold text-highlighted"
                                >
                                    <UIcon
                                        v-if="node.icon"
                                        :name="node.icon"
                                        class="size-3.5 shrink-0 text-dimmed"
                                    />
                                    <span class="truncate">{{ node.capability.title }}</span>
                                </span>
                                <span class="truncate text-xs font-medium text-(--state)">
                                    {{ $t(`workflows.capabilityState.${node.capability.state}`) }}
                                    <span v-if="relation[node.id]" class="text-muted">
                                        ·
                                        {{
                                            $t(`workflowGraph.relation.${relation[node.id]}`)
                                        }}</span
                                    >
                                </span>
                            </button>
                        </div>
                    </div>

                    <div
                        class="absolute top-3 right-3 flex flex-col gap-1 transition-opacity"
                        :class="
                            !expanded &&
                            'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                        "
                        @pointerdown.stop
                    >
                        <UButton
                            ref="toggle"
                            :icon="expanded ? 'i-lucide-minimize-2' : 'i-lucide-maximize-2'"
                            color="neutral"
                            variant="outline"
                            size="sm"
                            :aria-label="
                                expanded ? $t('workflowGraph.exitFull') : $t('workflowGraph.full')
                            "
                            @click="expanded = !expanded"
                        />
                        <UButton
                            icon="i-lucide-plus"
                            color="neutral"
                            variant="outline"
                            size="sm"
                            :aria-label="$t('workflowGraph.zoomIn')"
                            @click="zoomBy(1.25)"
                        />
                        <UButton
                            icon="i-lucide-minus"
                            color="neutral"
                            variant="outline"
                            size="sm"
                            :aria-label="$t('workflowGraph.zoomOut')"
                            @click="zoomBy(0.8)"
                        />
                        <UButton
                            icon="i-lucide-locate-fixed"
                            color="neutral"
                            variant="outline"
                            size="sm"
                            :aria-label="$t('workflowGraph.fit')"
                            @click="fit(true)"
                        />
                    </div>
                </div>
                <aside
                    v-if="expanded && $slots.aside"
                    class="fixed inset-y-0 right-0 z-50 hidden w-88 overflow-y-auto border-s border-default bg-default xl:block"
                >
                    <slot name="aside" />
                </aside>
            </div>
        </FocusScope>
    </Teleport>
</template>

<script setup lang="ts">
import { FocusScope } from "reka-ui";
import type { ComponentPublicInstance } from "vue";
import type { CapabilityView, StageView } from "#layers/workflows/shared/workflows.ts";

interface Props {
    /** Every block in the project; switched-off ones are left out of the map. */
    capabilities: CapabilityView[];
    stages: StageView[];
    selected?: string | null;
}

const { capabilities, stages, selected = null } = defineProps<Props>();

const emit = defineEmits<{ select: [capability: string]; clear: [] }>();

defineSlots<{ aside?: () => unknown }>();

defineOptions({ inheritAttrs: false });

const uid = useId();
const viewport = ref<HTMLElement | null>(null);
const toggle = ref<ComponentPublicInstance | null>(null);

const stageColors = computed(() =>
    Object.fromEntries(stages.map((stage, index) => [stage.id, stageColor(index)])),
);

const shown = computed(() => capabilities.filter(({ state }) => state !== "off"));
const layout = computed(() => graphLayout(shown.value));

const nodes = computed(() =>
    layout.value.nodes.map((node) => ({
        ...node,
        stateColor: stateColor(node.capability.state),
    })),
);

const relation = computed(() => pathRelation(shown.value, selected));

const edgeTones = ["path", "off", "plain"] as const;
type EdgeTone = (typeof edgeTones)[number];

const tones = computed<Record<EdgeTone, { stroke: string; width: number; opacity: number }>>(() => {
    const stage = capabilities.find(({ id }) => id === selected)?.stage;

    return {
        path: {
            stroke: (stage && stageColors.value[stage]) || "var(--ui-text-highlighted)",
            width: 2.5,
            opacity: 1,
        },
        off: { stroke: "var(--ui-border-accented)", width: 1, opacity: 0.12 },
        plain: { stroke: "var(--ui-text-muted)", width: 1.25, opacity: 0.6 },
    };
});

const edgeTone = ({ from, to }: { from: string; to: string }): EdgeTone => {
    if (!selected) return "plain";

    return relation.value[from] !== undefined && relation.value[to] !== undefined ? "path" : "off";
};

const orderedEdges = computed(() =>
    layout.value.edges
        .map((edge) => ({ ...edge, tone: edgeTone(edge) }))
        .sort((x, y) => Number(x.tone === "path") - Number(y.tone === "path")),
);

const { camera, easing, dragging, wasDragged, fit, zoomBy, wheel, press, move, release } =
    useGraphCamera(viewport, () => {
        const byId = new Map(layout.value.nodes.map((node) => [node.id, node]));
        const anchor = selected ? byId.get(selected) : undefined;
        if (!anchor) return { nodes: layout.value.nodes, anchor: null };

        // The block and what it unblocks next; its whole chain can span most of the map.
        const next = anchor.capability.unblocks.flatMap((id) => byId.get(id) ?? []);

        return { nodes: [anchor, ...next], anchor };
    });

const click = (id: string) => {
    if (!wasDragged()) emit("select", id);
};

const clickMap = (event: MouseEvent) => {
    if (!wasDragged() && !(event.target as Element).closest("button")) emit("clear");
};

const expanded = ref(false);
defineShortcuts({ escape: { usingInput: true, handler: () => (expanded.value = false) } });

/** Full screen claims Escape to close, so only the inline map treats it as a click on empty space. */
const keydownMap = (event: KeyboardEvent) => {
    if (event.key === "Escape" && !expanded.value) emit("clear");
};

onMounted(() => fit(false));
watch(expanded, async () => {
    await nextTick();
    fit(false);
    // Moving the map between the page and the body drops focus.
    (toggle.value?.$el as HTMLElement | undefined)?.focus();
});
watch(
    () => [selected, layout.value] as const,
    () => nextTick(() => fit(true)),
);
</script>
