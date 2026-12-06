<template>
    <span
        v-if="written !== locale"
        :lang="locale"
        class="w-fit rounded-full border border-accented px-2.5 py-0.5 text-label font-semibold tracking-label text-highlighted uppercase"
    >
        {{ $t(`posts.language.${written}`) }}
    </span>
</template>

<script setup lang="ts">
interface Props {
    /** The post's language, unset for Spanish. */
    lang?: string;
}

const props = defineProps<Props>();

const { locale } = useI18n();

const written = computed(() => (props.lang === "en" ? "en" : "es"));
</script>
