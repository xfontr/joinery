<template>
    <nav
        :aria-label="$t('nav.language')"
        class="items-center text-fine font-semibold uppercase"
    >
        <template v-for="(item, index) in items" :key="item.code">
            <span v-if="index" aria-hidden="true" class="text-dimmed">·</span>
            <span
                v-if="item.current"
                aria-current="true"
                class="inline-flex min-h-11 min-w-9 items-center justify-center text-highlighted"
            >
                {{ item.code }}
            </span>
            <ULink
                v-else
                raw
                :to="item.to"
                :locale="false"
                :lang="item.language"
                :hreflang="item.language"
                :aria-label="item.name"
                class="inline-flex min-h-11 min-w-11 items-center justify-center text-muted hover:text-highlighted"
            >
                {{ item.code }}
            </ULink>
        </template>
    </nav>
</template>

<script setup lang="ts">
const { locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const localePath = useLocalePath();

// A Spanish-only page has no English twin, so it offers the English home instead
const items = computed(() =>
    locales.value.map(({ code, name, language }) => ({
        code,
        name,
        language,
        current: code === locale.value,
        to: switchLocalePath(code) || localePath("index", code),
    })),
);
</script>
