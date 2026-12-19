<template>
    <section class="flex flex-col gap-3">
        <h2 class="font-semibold">{{ $t("workflowProjects.title") }}</h2>

        <I18nT
            v-if="projects.length === 0"
            keypath="workflowProjects.empty"
            tag="p"
            scope="global"
            class="text-sm text-muted"
        >
            <template #folder>
                <code class="font-mono">{{ PROJECTS_FOLDER }}</code>
            </template>
        </I18nT>

        <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            <WorkflowCard v-for="card in projects" :key="card.id" :card />
            <WorkflowNewProjectCard />
        </div>
    </section>
</template>

<script setup lang="ts">
import { PROJECTS_FOLDER, type ProjectCard } from "#layers/workflows/shared/workflows.ts";

interface Props {
    projects: ProjectCard[];
}

const { projects } = defineProps<Props>();
</script>
