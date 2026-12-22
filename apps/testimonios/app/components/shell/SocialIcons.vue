<template>
    <ul :aria-label="$t('nav.social')">
        <li v-for="item in shown" :key="item.to">
            <ULink
                raw
                :to="item.to"
                target="_blank"
                :aria-label="$t('a11y.newTab', { label: item.label })"
                class="grid size-11 place-items-center text-muted hover:text-primary"
            >
                <UIcon :name="item.icon" class="size-5" />
            </ULink>
        </li>
    </ul>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const shown = computed(() => site.social.filter(({ header }) => header));
</script>
