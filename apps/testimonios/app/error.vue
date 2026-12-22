<template>
    <UApp :locale="es">
        <NuxtLayout>
            <div class="site-wrap py-16 sm:py-24">
                <section
                    v-if="isNotFound"
                    data-error="not-found"
                    class="flex max-w-205 flex-col items-start gap-4"
                >
                    <p class="eyebrow">{{ $t("error.kicker", { status: error.status }) }}</p>
                    <h1 class="text-display">{{ $t("error.notFound.title") }}</h1>
                    <p class="max-w-measure text-muted">{{ $t("error.notFound.lead") }}</p>
                    <UButton
                        :to="{ name: 'index' }"
                        color="neutral"
                        :label="$t('error.notFound.home')"
                        class="mt-4"
                    />
                </section>

                <section
                    v-else
                    data-error="server"
                    class="flex max-w-205 flex-col items-start gap-4"
                >
                    <p class="eyebrow">{{ $t("error.kicker", { status: error.status }) }}</p>
                    <h1 class="text-display">{{ $t("error.server.title") }}</h1>
                    <p class="max-w-measure text-muted">
                        {{ $t("error.server.lead", { phone: site.contact.phone }) }}
                    </p>
                    <div class="mt-4 flex flex-col gap-3 self-stretch sm:flex-row sm:self-start">
                        <UButton
                            color="neutral"
                            :label="$t('error.server.retry')"
                            @click="reloadNuxtApp({ force: true })"
                        />
                        <UButton
                            :to="{ name: 'index' }"
                            color="neutral"
                            variant="outline"
                            :label="$t('error.server.home')"
                        />
                    </div>
                </section>
            </div>
        </NuxtLayout>
    </UApp>
</template>

<script lang="ts" setup>
import { es } from "@nuxt/ui/locale";
import type { NuxtError } from "#app";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const { site } = useAppConfig();

const isNotFound = computed(() => error.status === 404);

useErrorHead(() => error.status);
</script>
