<template>
    <UApp :locale="locales[locale]">
        <NuxtLayout>
            <div class="bg-muted pt-12 pb-14 min-[900px]:pt-18 min-[900px]:pb-20">
                <div class="mx-auto max-w-300 px-5 min-[900px]:px-10">
                    <section
                        v-if="error.status === 404"
                        data-error="not-found"
                        class="flex flex-col items-start gap-4"
                    >
                        <p class="text-muted">{{ $t("error.kicker", { status: error.status }) }}</p>
                        <h1 class="max-w-2xl text-4xl/10 text-balance lg:text-5xl/13 xl:text-h1/15">
                            {{ $t("error.notFound.title") }}
                        </h1>
                        <p class="max-w-xl text-lg/7.5">{{ $t("error.notFound.lead") }}</p>
                        <UButton
                            :to="$localePath('index')"
                            color="secondary"
                            size="xl"
                            :label="$t('error.notFound.home')"
                            class="mt-4"
                        />
                    </section>

                    <section v-else data-error="server" class="flex flex-col items-start gap-4">
                        <p class="text-muted">{{ $t("error.kicker", { status: error.status }) }}</p>
                        <h1 class="max-w-2xl text-4xl/10 text-balance lg:text-5xl/13 xl:text-h1/15">
                            {{ $t("error.server.title") }}
                        </h1>
                        <p class="max-w-xl text-lg/7.5">{{ $t("error.server.lead") }}</p>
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
                </div>
            </div>
        </NuxtLayout>
    </UApp>
</template>

<script lang="ts" setup>
import type { NuxtError } from "#app";
import { en, es } from "@nuxt/ui/locale";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const locales = { es, en };
const { locale } = useI18n();

const { site } = useAppConfig();

useErrorHead(() => error.status);
</script>
