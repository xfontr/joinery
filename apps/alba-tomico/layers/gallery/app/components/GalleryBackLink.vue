<template>
    <NuxtLink
        :to
        data-theme="default"
        class="fixed bottom-m left-m z-m flex h-11 items-center text-m text-default mix-blend-difference bracketed"
    >
        <span aria-hidden="true">{{ $t("project.back") }}</span> {{ $t(`menu.${genre}`) }}
    </NuxtLink>
</template>

<script setup lang="ts">
import type { GenreName } from "#layers/genres/shared/types/GenreName";

const { to, genre } = defineProps<Props>();

interface Props {
    to: string;
    genre: GenreName;
}
</script>
