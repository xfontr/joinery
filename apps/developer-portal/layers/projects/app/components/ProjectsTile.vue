<template>
    <UCard
        :as="NuxtLink"
        to="/projects"
        variant="link"
        class="h-full"
        :ui="{ body: 'flex h-full flex-col gap-1' }"
    >
        <div class="flex items-center gap-1.5 text-xs text-muted">
            <UIcon name="i-lucide-boxes" class="size-3.5" />
            {{ $t("projectsTile.label") }}
        </div>

        <div data-figure class="text-2xl leading-none">
            {{ count }}
        </div>
    </UCard>
</template>

<script setup lang="ts">
const NuxtLink = resolveComponent("NuxtLink");
const count = projectsArtifact()?.projects.length ?? 0;
</script>
