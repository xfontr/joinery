<template>
    <UApp :locale="es">
        <NuxtLayout>
            <UContainer class="py-16 md:py-24">
                <section
                    v-if="error.status === 404"
                    data-error="not-found"
                    class="flex flex-col items-start gap-4"
                >
                    <p class="text-muted">{{ $t("error.kicker", { status: error.status }) }}</p>
                    <h1 class="max-w-2xl text-4xl text-balance md:text-6xl">
                        {{ $t("error.notFound.title") }}
                    </h1>
                    <p class="max-w-prose text-xl">{{ $t("error.notFound.lead") }}</p>
                    <UButton
                        to="/"
                        color="secondary"
                        size="xl"
                        :label="$t('error.notFound.home')"
                        class="mt-4"
                    />
                </section>

                <section v-else data-error="server" class="flex flex-col items-start gap-4">
                    <p class="text-muted">{{ $t("error.kicker", { status: error.status }) }}</p>
                    <h1 class="max-w-2xl text-4xl text-balance md:text-6xl">
                        {{ $t("error.server.title") }}
                    </h1>
                    <p class="max-w-prose text-xl">{{ $t("error.server.lead") }}</p>
                    <div class="mt-4 flex flex-wrap gap-3">
                        <UButton
                            color="secondary"
                            size="xl"
                            icon="i-lucide-rotate-cw"
                            :label="$t('error.server.retry')"
                            @click="reloadNuxtApp({ force: true })"
                        />
                        <UButton
                            :to="site.contact.phoneHref"
                            color="neutral"
                            variant="outline"
                            size="xl"
                            :label="$t('actions.callNumber', { phone: site.contact.phone })"
                        />
                    </div>
                </section>
            </UContainer>
        </NuxtLayout>
    </UApp>
</template>

<script lang="ts" setup>
import type { NuxtError } from "#app";
import { es } from "@nuxt/ui/locale";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const { site } = useAppConfig();

useErrorHead(() => error.status);
</script>
