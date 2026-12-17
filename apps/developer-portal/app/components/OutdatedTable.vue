<template>
    <div data-scroll-x class="overflow-x-auto">
        <table class="data-table">
            <thead>
                <tr>
                    <th>{{ $t("outdatedTable.columns.package") }}</th>
                    <th class="numeric">{{ $t("outdatedTable.columns.current") }}</th>
                    <th class="numeric hidden sm:table-cell">
                        {{ $t("outdatedTable.columns.wanted") }}
                    </th>
                    <th class="numeric">{{ $t("outdatedTable.columns.latest") }}</th>
                    <template v-if="dependents">
                        <th class="numeric hidden sm:table-cell">
                            {{ $t("outdatedTable.columns.projects") }}
                        </th>
                        <th class="hidden lg:table-cell">
                            {{ $t("outdatedTable.columns.usedBy") }}
                        </th>
                    </template>
                </tr>
            </thead>
            <tbody>
                <tr v-for="item in rows" :key="item.name">
                    <td class="font-mono">
                        {{ item.name }}
                        <span v-if="item.isDeprecated" class="tone-bad">
                            {{ $t("outdatedTable.deprecated") }}
                        </span>
                    </td>
                    <td class="numeric font-mono">{{ item.current }}</td>
                    <td class="numeric hidden font-mono sm:table-cell">{{ item.wanted }}</td>
                    <td class="numeric font-mono text-highlighted">{{ item.latest }}</td>
                    <template v-if="dependents">
                        <td class="numeric hidden font-mono sm:table-cell">
                            {{ item.dependents.length }}
                        </td>
                        <td
                            class="hidden max-w-64 truncate font-mono text-xs text-muted lg:table-cell"
                            :title="item.usedBy"
                        >
                            {{ item.usedBy }}
                        </td>
                    </template>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup lang="ts">
interface OutdatedRow {
    name: string;
    current: string;
    wanted: string;
    latest: string;
    isDeprecated: boolean;
    dependents: string[];
}

interface Props {
    outdated: OutdatedRow[];
    /** Shows which projects use each package, for a list that spans the workspace. */
    dependents?: boolean;
}

const { outdated, dependents = false } = defineProps<Props>();

const rows = computed(() =>
    outdated.map((item) => ({ ...item, usedBy: item.dependents.join(", ") })),
);
</script>
