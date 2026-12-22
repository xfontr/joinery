<template>
    <header class="site-wrap">
        <div
            class="grid items-end gap-x-16 gap-y-6 border-b border-accented pt-14 pb-8 lg:grid-cols-[1fr_28rem]"
        >
            <div>
                <h1 class="text-section">{{ $t("directory.title") }}</h1>
                <p class="mt-3 max-w-measure text-lead text-muted">
                    {{ $t("directory.intro", { count }) }}
                </p>
            </div>
            <form role="search" @submit.prevent>
                <UInput
                    v-model="query"
                    type="search"
                    size="xl"
                    icon="i-lucide-search"
                    :placeholder="$t('directory.searchPlaceholder')"
                    :aria-label="$t('directory.search')"
                    class="w-full"
                    :ui="{ base: 'h-13 bg-elevated text-body ring-(length:--rule-width)' }"
                />
            </form>
        </div>
    </header>
</template>

<script setup lang="ts">
interface Props {
    total: number;
}

const { total } = defineProps<Props>();

const query = defineModel<string>({ required: true });

const { n } = useI18n();

const count = computed(() => n(total));
</script>
