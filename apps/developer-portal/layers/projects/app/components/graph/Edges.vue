<template>
    <UCard variant="flush">
        <template #header>
            <h2 class="font-semibold">{{ $t("graphEdges.title") }}</h2>
            <p class="text-xs text-muted">{{ $t("graphEdges.lead") }}</p>
        </template>

        <div class="divide-y divide-default">
            <div
                v-for="project in rows"
                :key="project.name"
                class="flex items-start gap-4 px-4 py-3"
            >
                <div class="w-56 shrink-0">
                    <NuxtLink :to="project.to" class="block text-sm font-medium hover:underline">
                        {{ project.name }}
                    </NuxtLink>
                    <div class="font-mono text-xs text-dimmed">{{ project.root }}</div>
                </div>

                <div class="flex w-56 shrink-0 flex-wrap gap-1.5">
                    <UBadge
                        v-for="tag in project.tags"
                        :key="tag.label"
                        :color="tag.color"
                        variant="subtle"
                        size="sm"
                        class="font-mono text-xs"
                        :label="tag.label"
                    />
                </div>

                <div class="flex min-w-0 flex-1 flex-col gap-0.5 text-xs text-muted">
                    <div v-if="project.uses" class="truncate">
                        {{ $t("graphEdges.uses", { list: project.uses }) }}
                    </div>
                    <div v-if="project.usedBy" class="truncate">
                        {{ $t("graphEdges.usedBy", { list: project.usedBy }) }}
                    </div>
                    <div v-if="!project.uses && !project.usedBy" class="text-dimmed">
                        {{ $t("graphEdges.leaf") }}
                    </div>
                </div>
            </div>
        </div>
    </UCard>
</template>

<script setup lang="ts">
import { folderOf } from "#layers/snapshot/shared/projectAreas.ts";
import type { ProjectNode } from "#layers/snapshot/shared/types/ProjectNode.ts";

interface Props {
    projects: ProjectNode[];
}

const { projects } = defineProps<Props>();

const tagColor = (label: string): "primary" | "neutral" =>
    label.startsWith("type:") ? "primary" : "neutral";

const rows = computed(() =>
    projects.map((project) => ({
        name: project.name,
        root: project.root,
        to: `/projects/${folderOf(project.root)}`,
        tags: project.tags.map((label) => ({ label, color: tagColor(label) })),
        uses: project.dependsOn.join(", "),
        usedBy: project.dependedOnBy.join(", "),
    })),
);
</script>
