<template>
    <UAlert
        v-if="blank"
        color="info"
        variant="subtle"
        icon="i-lucide-map"
        :title="$t('workflowAlerts.blank.title')"
    >
        <template #description>
            <I18nT keypath="workflowAlerts.blank.description" scope="global">
                <template #extras>
                    <code class="font-mono">{{ EXTRAS }}</code>
                </template>
                <template #file>
                    <code class="font-mono">{{ `${PROJECTS_FOLDER}${project}.yaml` }}</code>
                </template>
            </I18nT>
        </template>
    </UAlert>
</template>

<script setup lang="ts">
import { PROJECTS_FOLDER } from "#layers/workflows/shared/workflows.ts";

interface Props {
    project: string;
    blank: boolean;
}

const { project, blank } = defineProps<Props>();

const EXTRAS = "extras";
</script>
