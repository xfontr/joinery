<template>
    <UApp :locale="locales[locale]">
        <NuxtLayout>
            <div class="bg-muted pt-12 pb-14 min-[900px]:pt-18 min-[900px]:pb-20">
                <div class="site-wrap">
                    <section :data-error="page.id" class="flex flex-col items-start gap-4">
                        <p class="text-muted">{{ $t("error.kicker", { status: error.status }) }}</p>
                        <h1 class="max-w-2xl text-4xl/10 text-balance lg:text-5xl/13 xl:text-h1/15">
                            {{ page.title }}
                        </h1>
                        <p class="max-w-xl text-lg/7.5">{{ page.lead }}</p>
                        <div class="mt-4 flex flex-wrap gap-3">
                            <UButton
                                v-for="action in page.actions"
                                :key="action.label"
                                color="secondary"
                                size="xl"
                                v-bind="action"
                            />
                        </div>
                    </section>
                </div>
            </div>
        </NuxtLayout>
    </UApp>
</template>

<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui";
import type { NuxtError } from "#app";
import { es, fr } from "@nuxt/ui/locale";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const locales = { es, fr };
const { locale, t } = useI18n();
const localePath = useLocalePath();

const { site } = useAppConfig();

const page = computed((): { id: string; title: string; lead: string; actions: ButtonProps[] } =>
    error.status === 404
        ? {
              id: "not-found",
              title: t("error.notFound.title"),
              lead: t("error.notFound.lead"),
              actions: [{ to: localePath("index"), label: t("error.notFound.home") }],
          }
        : {
              id: "server",
              title: t("error.server.title"),
              lead: t("error.server.lead"),
              actions: [
                  {
                      icon: "i-lucide-rotate-cw",
                      label: t("error.server.retry"),
                      onClick: () => reloadNuxtApp({ force: true }),
                  },
                  {
                      to: site.contact.phoneHref,
                      color: "neutral",
                      variant: "outline",
                      label: t("actions.callNumber", { phone: site.contact.phone }),
                  },
              ],
          },
);

useErrorHead(() => error.status);
</script>
