<template>
    <WidgetPanel
        :title="$t('healthOutdated.title')"
        :meta="$t('healthOutdated.meta')"
        :count="rows.length"
    >
        <EmptyState v-if="rows.length === 0">
            {{ outdated ? $t("healthOutdated.upToDate") : $t("healthOutdated.notCollected") }}
        </EmptyState>
        <OutdatedTable v-else :outdated="rows" dependents />
    </WidgetPanel>
</template>

<script setup lang="ts">
import type { OutdatedPackage } from "#layers/snapshot/shared/types/OutdatedPackage.ts";

interface Props {
    /** Null when `pnpm outdated` never ran, which is not the same as nothing being outdated. */
    outdated: OutdatedPackage[] | null;
}

const { outdated } = defineProps<Props>();

const rows = computed(() => outdated ?? []);
</script>
