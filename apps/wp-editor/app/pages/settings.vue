<template>
    <UDashboardPanel id="settings">
        <template #header>
            <UDashboardNavbar :title="$t('app.nav.settings')" icon="i-lucide-settings-2">
                <template #right>
                    <UButton
                        v-if="draft"
                        icon="i-lucide-save"
                        :label="$t('settings.save')"
                        :disabled="!dirty"
                        :loading="saving"
                        @click="save"
                    />
                </template>
            </UDashboardNavbar>
        </template>

        <template #body>
            <UAlert
                v-if="error"
                color="error"
                variant="subtle"
                icon="i-lucide-triangle-alert"
                :title="$t('app.unreadable')"
                :description="errorMessage"
            />

            <div v-else-if="draft" class="flex w-full max-w-2xl flex-col gap-8">
                <section class="flex flex-col gap-3">
                    <h2 class="font-semibold">{{ $t("settings.wordpress") }}</h2>
                    <UPageCard
                        variant="subtle"
                        :ui="{ container: 'gap-y-0 divide-y divide-default' }"
                    >
                        <UFormField
                            :label="$t('settings.dryRun.label')"
                            :description="$t('settings.dryRun.description')"
                            orientation="horizontal"
                            class="pb-4"
                        >
                            <USwitch v-model="draft.dryRun" />
                        </UFormField>

                        <UFormField
                            :label="$t('settings.pause.label')"
                            :description="
                                $t('settings.pause.description', {
                                    pause: DEFAULT_SETTINGS.pauseMs,
                                })
                            "
                            orientation="horizontal"
                            class="pt-4"
                        >
                            <UInputNumber
                                v-model="draft.pauseMs"
                                :min="0"
                                :max="MAX_PAUSE_MS"
                                :step="100"
                                class="w-48"
                            />
                        </UFormField>
                    </UPageCard>
                </section>

                <section class="flex flex-col gap-3">
                    <h2 class="font-semibold">{{ $t("settings.bulkApply") }}</h2>
                    <UPageCard
                        variant="subtle"
                        :ui="{ container: 'gap-y-0 divide-y divide-default' }"
                    >
                        <UFormField
                            :label="$t('settings.gate.label')"
                            :description="$t('settings.gate.description')"
                            orientation="horizontal"
                            class="pb-4"
                        >
                            <USelect v-model="draft.reviewGate" :items="GATES" class="w-48" />
                        </UFormField>

                        <UFormField
                            v-if="draft.reviewGate !== 'none'"
                            :label="$t('settings.level.label')"
                            :description="$t('settings.level.description')"
                            orientation="horizontal"
                            class="py-4"
                        >
                            <USelect
                                v-model="draft.bulkApplyMinLevel"
                                :items="LEVELS"
                                class="w-48"
                            />
                        </UFormField>

                        <UFormField
                            :label="$t('settings.requireDryRun.label')"
                            :description="$t('settings.requireDryRun.description')"
                            orientation="horizontal"
                            class="pt-4"
                        >
                            <USwitch v-model="draft.requireDryRun" />
                        </UFormField>
                    </UPageCard>
                </section>
            </div>
        </template>
    </UDashboardPanel>
</template>

<script setup lang="ts">
import type { SelectItem } from "@nuxt/ui";
import type { Settings } from "#shared/types/Settings.ts";
import { DEFAULT_SETTINGS, MAX_PAUSE_MS } from "#shared/constants.ts";

const toast = useToast();
const { t } = useI18n();
const { data: settings, error } = await useFetch("/api/settings");
const errorMessage = computed(() => (error.value ? messageOf(error.value) : ""));

const draft = ref<Settings | null>(settings.value ? { ...settings.value } : null);
const dirty = computed(() => JSON.stringify(draft.value) !== JSON.stringify(settings.value));
const saving = ref(false);

const GATES = computed(() =>
    (["all", "requested", "none"] as const).map((value): SelectItem => ({
        value,
        label: t(`settings.gate.${value}`),
    })),
);

const LEVELS = computed(() =>
    (["seen", "confirmed"] as const).map((value): SelectItem => ({
        value,
        label: t(`settings.level.${value}`),
    })),
);

const save = async () => {
    saving.value = true;

    try {
        const saved = await $fetch("/api/settings", {
            method: "PUT",
            body: draft.value,
        });

        settings.value = saved;
        draft.value = { ...saved };
        toast.add({ title: t("settings.saved"), color: "success", icon: "i-lucide-check" });
    } catch (saveError) {
        toast.add({
            title: t("settings.notSaved"),
            description: messageOf(saveError),
            color: "error",
        });
    } finally {
        saving.value = false;
    }
};
</script>
