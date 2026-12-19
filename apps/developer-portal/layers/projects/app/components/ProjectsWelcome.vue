<template>
    <section class="flex flex-col gap-3">
        <div class="max-w-3xl">
            <h2 class="text-2xl font-semibold">
                {{ readme?.title ?? $t("projectsWelcome.title") }}
            </h2>
            <p class="mt-1 text-sm text-muted">
                {{ readme?.description ?? $t("projectsWelcome.noSummary") }}
            </p>
        </div>

        <div class="grid gap-3 @2xl:grid-cols-3">
            <UCard
                v-for="route in ROUTES"
                :key="route.to"
                :as="NuxtLink"
                :to="route.to"
                variant="link"
            >
                <UIcon :name="route.icon" class="size-5 text-muted" />
                <h3 class="mt-3 font-semibold">
                    {{ $t(`projectsWelcome.routes.${route.id}.title`) }}
                </h3>
                <p class="mt-1 text-sm text-muted">
                    {{ $t(`projectsWelcome.routes.${route.id}.line`) }}
                </p>
            </UCard>
        </div>
    </section>
</template>

<script setup lang="ts">
const NuxtLink = resolveComponent("NuxtLink");

const ROUTES = [
    { id: "explore", to: "/projects", icon: "i-lucide-boxes" },
    { id: "understand", to: "/graph", icon: "i-lucide-git-fork" },
    { id: "contribute", to: "/wiki/docs/guides/first-hour", icon: "i-lucide-play" },
];

const { data: readme } = await useAsyncData("repository-readme", () =>
    queryCollection("docs").path("/readme").select("title", "description").first(),
);
</script>
