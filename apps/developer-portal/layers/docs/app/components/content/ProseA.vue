<template>
    <NuxtLink
        v-if="file && repoUrl"
        :to="`${repoUrl}/blob/master/${file}`"
        target="_blank"
        external
    >
        <slot />
    </NuxtLink>

    <span v-else-if="file">
        <slot />
    </span>

    <NuxtLink v-else :href="href" :target="target">
        <slot />
    </NuxtLink>
</template>

<script setup lang="ts">
import { REPO_SCHEME } from "#layers/docs/shared/docLinks.ts";

interface Props {
    href?: string;
    target?: string;
}

const { href, target } = defineProps<Props>();

const {
    public: { repoUrl },
} = useRuntimeConfig();

// Everything else `remarkDocLinks` already resolved to a route; only the forge's own URL is runtime
// config, so only this half is left to the renderer.
const file = computed(() =>
    href?.startsWith(REPO_SCHEME)
        ? decodeURIComponent(href.slice(REPO_SCHEME.length))
        : null,
);
</script>
