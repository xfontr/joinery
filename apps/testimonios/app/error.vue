<template>
    <NuxtLayout>
        <main :data-error="isNotFound ? 'not-found' : 'server'">
            <h1>{{ error.status }}</h1>
            <p>{{ $t(isNotFound ? "error.notFound" : "error.server") }}</p>
            <NuxtLink to="/">{{ $t("error.home") }}</NuxtLink>
        </main>
    </NuxtLayout>
</template>

<script lang="ts" setup>
import type { NuxtError } from "#app";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const isNotFound = computed(() => error.status === 404);

useErrorHead(() => error.status);
</script>
