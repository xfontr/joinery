<template>
    <div class="flex flex-wrap items-center gap-2">
        <template v-if="dirty">
            <UButton
                icon="i-lucide-save"
                :label="$t('toolbar.save')"
                :loading="!!busy"
                @click="emit('save')"
            />
            <UButton
                color="neutral"
                variant="ghost"
                :label="$t('toolbar.discard')"
                @click="emit('discard')"
            />
            <USeparator orientation="vertical" class="h-6" />
        </template>

        <UButton
            v-if="item.state.drift"
            icon="i-lucide-refresh-cw"
            color="warning"
            :label="$t('toolbar.repull')"
            :loading="!!busy"
            @click="emit('act', 'repull')"
        />

        <UTooltip
            :text="confirmed ? $t('toolbar.backToSeen') : $t('toolbar.confirm')"
            :kbds="['c']"
        >
            <UButton
                v-if="confirmed && pending"
                icon="i-lucide-check-check"
                color="success"
                variant="solid"
                :label="$t('toolbar.confirmed')"
                :disabled="dirty"
                @click="emit('act', 'unconfirm')"
            />
            <UButton
                v-else
                icon="i-lucide-check"
                color="success"
                variant="soft"
                :label="$t('toolbar.confirm')"
                :disabled="!pending || dirty"
                @click="emit('act', 'confirm')"
            />
        </UTooltip>
        <UButton
            v-if="rejected"
            icon="i-lucide-rotate-ccw"
            color="error"
            variant="outline"
            :label="$t('toolbar.undoReject')"
            @click="emit('act', 'unreject')"
        />
        <UButton
            v-else
            icon="i-lucide-x"
            color="error"
            variant="soft"
            :label="$t('toolbar.reject')"
            :disabled="!pending || dirty"
            @click="emit('act', 'reject')"
        />
        <UButton
            :icon="dryRun ? 'i-lucide-flask-conical' : 'i-lucide-upload'"
            :label="dryRun ? $t('toolbar.dryRun') : $t('toolbar.apply')"
            :disabled="!pending || dirty || !!item.state.drift"
            :loading="applying"
            @click="emit('act', dryRun ? 'dry-run' : 'apply')"
        />
        <UButton
            v-if="live"
            icon="i-lucide-undo-2"
            color="neutral"
            variant="outline"
            :label="$t('toolbar.restore')"
            :disabled="dryRun"
            :loading="restoring"
            @click="emit('act', 'restore')"
        />
    </div>
</template>

<script setup lang="ts">
import { isApplied, isPending } from "#shared/rules.ts";
import type { ItemSummary } from "#shared/types/ItemSummary.ts";
import type { ItemAction } from "~/composables/useChangeset";

interface Props {
    item: ItemSummary;
    busy: string | null;
    dirty: boolean;
    dryRun: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{ act: [action: ItemAction]; save: []; discard: [] }>();

const pending = computed(() => isPending(props.item));
const applying = computed(() => props.busy === "apply" || props.busy === "dry-run");
const restoring = computed(() => props.busy === "restore");
const live = computed(() => isApplied(props.item));
const confirmed = computed(() => props.item.state.level === "confirmed");
const rejected = computed(() => !!props.item.state.rejected);
</script>
