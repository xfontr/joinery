<template>
    <span
        v-if="lang !== locale"
        :lang="locale"
        class="w-fit rounded-full border border-accented px-2.5 py-0.5 text-label font-semibold tracking-label text-highlighted uppercase"
    >
        {{ $t(`posts.language.${lang}`) }}
    </span>
</template>

<script setup lang="ts">
import type { PostSummary } from "~/utils/postSummary";

interface Props {
    /** The language the post is written in. */
    lang: PostSummary["lang"];
}

defineProps<Props>();

const { locale } = useI18n();
</script>
