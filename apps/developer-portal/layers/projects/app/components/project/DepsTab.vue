<template>
    <WidgetPanel
        :title="$t('projectDepsTab.title')"
        :meta="$t('projectDepsTab.meta')"
        to="/deps"
        :count="outdated.length"
    >
        <OutdatedTable v-if="outdated.length > 0" :outdated />
        <EmptyState v-else>{{ $t("projectDepsTab.current") }}</EmptyState>
    </WidgetPanel>
</template>

<script setup lang="ts">
import type { OutdatedPackage } from "#layers/snapshot/shared/types/OutdatedPackage.ts";

interface Props {
    outdated: OutdatedPackage[];
}

const { outdated } = defineProps<Props>();
</script>
