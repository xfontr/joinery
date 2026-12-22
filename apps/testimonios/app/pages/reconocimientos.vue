<template>
    <div>
        <BasePageHead :eyebrow="$t('recognitions.eyebrow')" :title="$t('recognitions.title')">
            {{ $t("recognitions.intro") }}
        </BasePageHead>

        <section class="site-wrap pb-16 sm:pb-24">
            <LettersReceived :title="$t('recognitions.letters')" :letters />
        </section>
    </div>
</template>

<script setup lang="ts">
const { t } = useI18n();

const { data: cartas, error } = await useFetch("/api/cartas");

throwIfFailed(error);

const letters = computed(() => (cartas.value ?? []).map(toReceivedLetter));

useSeoMeta({ title: () => t("recognitions.title"), description: () => t("recognitions.intro") });
</script>
