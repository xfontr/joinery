<template>
    <EmptyState icon="i-lucide-circle-dot">
        {{ none ? $t("issues.empty") : $t("issues.noMatch") }}
        <template v-if="none && !failed" #hint>
            <I18nT keypath="issues.file" scope="global">
                <template #command>
                    <code class="font-mono">{{ ADD }}</code>
                </template>
            </I18nT>
        </template>
    </EmptyState>
</template>

<script setup lang="ts">
interface Props {
    /** No issue was read at all, rather than none matching the filter. */
    none: boolean;
    failed: boolean;
}

const { none, failed } = defineProps<Props>();

const ADD = "pnpm issue:add";
</script>
