<template>
    <UCard variant="flush">
        <div class="divide-y divide-default">
            <NuxtLink
                v-for="entry in entries"
                :key="entry.path"
                :to="{ query: { project: entry.folder } }"
                :aria-current="selected === entry.path ? 'true' : undefined"
                class="block px-4 py-2.5 text-left transition-colors hover:bg-elevated/50"
                :class="selected === entry.path ? 'bg-elevated' : ''"
            >
                <div class="truncate font-mono text-sm">{{ entry.name }}</div>
                <div class="flex items-center gap-2 text-xs text-dimmed">
                    <span v-if="entry.version">
                        {{ $t("changelogList.version", { version: entry.version }) }}
                    </span>
                    <span v-if="entry.unreleased > 0" class="tone-warn">
                        {{ $t("changelogList.unreleased", { count: entry.unreleased }) }}
                    </span>
                </div>
            </NuxtLink>
        </div>
    </UCard>
</template>

<script setup lang="ts">
import { changelogRoot, projectDisplayName } from "#layers/projects/app/utils/changelogs.ts";
import { folderOf } from "#layers/snapshot/shared/projectAreas.ts";
import type { ProjectMetrics } from "#layers/snapshot/shared/types/ProjectMetrics.ts";

interface Props {
    changelogs: { path: string }[];
    projects: ProjectMetrics[];
    /** The path of the changelog on show. */
    selected: string | null;
}

const { changelogs, projects, selected } = defineProps<Props>();

const entries = computed(() =>
    changelogs.map(({ path }) => {
        const root = changelogRoot(path);
        const metric = projects.find((project) => project.root === root);

        return {
            path,
            folder: folderOf(root),
            name: projectDisplayName(root),
            version: metric?.currentVersion ?? null,
            unreleased: metric?.unreleasedCommits ?? 0,
        };
    }),
);
</script>
