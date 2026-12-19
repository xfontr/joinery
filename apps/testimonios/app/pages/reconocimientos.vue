<template>
    <div>
        <BasePageHead :eyebrow="$t('recognitions.eyebrow')" :title="$t('recognitions.title')">
            {{ $t("recognitions.intro") }}
        </BasePageHead>

        <section class="site-wrap pb-16 sm:pb-24">
            <LettersReceived
                :eyebrow="$t('recognitions.count', letters.length)"
                :title="$t('recognitions.letters')"
                :letters
            />
        </section>
    </div>
</template>

<script setup lang="ts">
import type { Carta } from "#layers/catalog/shared/types/Carta";
import type { ReceivedLetter } from "~/types/ReceivedLetter";

const { t } = useI18n();

const { data: cartas, error } = await useFetch<Carta[]>("/api/cartas");

// The server renders the error page either way, and Nitro logs every fatal error it serves
if (error.value) {
    throw createError({
        status: error.value.statusCode,
        statusText: error.value.statusMessage,
        fatal: import.meta.client,
    });
}

const letters = computed((): ReceivedLetter[] =>
    (cartas.value ?? []).map((carta) => ({
        id: carta.slug,
        date: carta.date ?? "",
        name: carta.name,
        role: carta.role ?? "",
        text: carta.text,
    })),
);

useSeoMeta({ title: () => t("recognitions.title"), description: () => t("recognitions.intro") });
</script>
