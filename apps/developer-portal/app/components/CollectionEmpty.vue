<template>
    <EmptyState :icon>
        <I18nT
            :keypath="collected ? 'collectionEmpty.nothingCollected' : 'collectionEmpty.nothing'"
            scope="global"
        >
            <template #folder>
                <code class="font-mono">{{ folder }}</code>
            </template>
        </I18nT>
        <template #hint>
            <I18nT keypath="collectionEmpty.writes" scope="global">
                <template #skill>
                    <code class="font-mono">{{ skill }}</code>
                </template>
                <template #each>{{ each }}</template>
                <template #collect>
                    <I18nT v-if="collected" keypath="collectionEmpty.collect" scope="global">
                        <template #command>
                            <code class="font-mono">{{ COLLECT_COMMAND }}</code>
                        </template>
                    </I18nT>
                </template>
            </I18nT>
        </template>
    </EmptyState>
</template>

<script setup lang="ts">
const { icon, folder, skill, each, collected = true } = defineProps<Props>();

interface Props {
    icon: string;
    /** The folder the records live in, such as `docs/audits/`. */
    folder: string;
    /** The skill that writes the records. */
    skill: string;
    /** How the records are filed, such as "them, one dated file per audit". */
    each: string;
    /** False for records read straight from the content collection, which no collect step reads. */
    collected?: boolean;
}
</script>
