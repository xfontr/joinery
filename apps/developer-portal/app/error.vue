<template>
    <UApp>
        <main id="content">
            <section
                :data-error="page.id"
                class="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-10 pb-20 md:px-10 md:pt-20"
            >
                <p class="font-mono text-xs text-muted uppercase">
                    {{ $t("error.kicker", { status: error.status }) }}
                </p>
                <h1 class="font-display text-title text-highlighted" :class="page.titleClass">
                    {{ page.title }}
                </h1>
                <p class="max-w-xl text-lg text-muted">{{ page.lead }}</p>
                <div class="flex flex-col gap-3 sm:flex-row">
                    <UButton
                        v-for="action in page.actions"
                        :key="action.label"
                        v-bind="action"
                        class="justify-center"
                    />
                </div>
            </section>
        </main>
    </UApp>
</template>

<script lang="ts" setup>
import type { ButtonProps } from "@nuxt/ui";
import type { NuxtError } from "#app";
import "#layers/design/app/assets/main.css";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const { t } = useI18n();

interface ErrorView {
    id: string;
    titleClass: string;
    title: string;
    lead: string;
    actions: ButtonProps[];
}

const NOT_FOUND: ErrorView = {
    id: "not-found",
    titleClass: "md:text-statement",
    title: t("error.notFound.title"),
    lead: t("error.notFound.lead"),
    actions: [{ to: "/", label: t("error.notFound.home") }],
};

const SERVER: ErrorView = {
    id: "server",
    titleClass: "",
    title: t("error.server.title"),
    lead: t("error.server.lead"),
    actions: [
        {
            icon: "i-lucide-rotate-cw",
            label: t("error.server.retry"),
            onClick: () => reloadNuxtApp({ force: true }),
        },
        { to: "/", variant: "outline", color: "neutral", label: t("error.server.home") },
    ],
};

const page = computed(() => (error.status === 404 ? NOT_FOUND : SERVER));

useErrorHead(() => error.status);
</script>
