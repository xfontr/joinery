<template>
    <UApp>
        <NuxtLayout>
            <section
                :data-error="page.id"
                class="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-10 pb-20 md:px-10 md:pt-20"
            >
                <p class="font-mono text-meta text-muted">
                    {{ $t("error.kicker", { status: error.status }) }}
                </p>
                <h1 class="text-title text-highlighted">{{ page.title }}</h1>
                <p class="max-w-xl text-lead text-muted">{{ page.lead }}</p>
                <div class="flex flex-col gap-3 sm:flex-row">
                    <UButton
                        v-for="action in page.actions"
                        :key="action.label"
                        v-bind="action"
                        class="justify-center"
                    />
                </div>
            </section>
        </NuxtLayout>
    </UApp>
</template>

<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui";
import type { NuxtError } from "#app";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const { t } = useI18n();

const SECONDARY = { variant: "outline", color: "neutral" } as const;

const NOT_FOUND = {
    id: "not-found",
    title: t("error.notFound.title"),
    lead: t("error.notFound.lead"),
    actions: [
        { to: "/", label: t("error.notFound.home") },
        {
            ...SECONDARY,
            to: portalUrl("/"),
            trailingIcon: "i-lucide-arrow-right",
            label: t("error.notFound.developer"),
        },
    ],
};

const SERVER = {
    id: "server",
    title: t("error.server.title"),
    lead: t("error.server.lead"),
    actions: [
        {
            icon: "i-lucide-rotate-cw",
            label: t("error.server.retry"),
            onClick: () => reloadNuxtApp({ force: true }),
        },
        { ...SECONDARY, to: "/", label: t("error.server.home") },
    ],
};

const page = computed((): { id: string; title: string; lead: string; actions: ButtonProps[] } =>
    error.status === 404 ? NOT_FOUND : SERVER,
);

useErrorHead(() => error.status);
</script>
