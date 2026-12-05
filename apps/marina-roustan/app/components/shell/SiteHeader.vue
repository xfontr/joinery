<template>
    <UHeader
        v-model:open="open"
        :title="$t('site.name')"
        to="/"
        :ui="{
            title: 'min-h-11 items-center',
            center: 'hidden md:flex',
            toggle: 'md:hidden',
            content: 'md:hidden',
            overlay: 'md:hidden',
        }"
    >
        <LazyUNavigationMenu
            hydrate-on-media-query="(min-width: 768px)"
            :items
            variant="link"
            :aria-label="$t('nav.label')"
        />

        <template #right>
            <UButton :to="site.contactPage" color="secondary" :label="$t('actions.appointment')" />
        </template>

        <template #toggle="{ toggle, ui }">
            <UButton
                color="neutral"
                variant="outline"
                :label="$t('header.menu')"
                :aria-expanded="open"
                :class="ui.toggle()"
                @click="toggle"
            />
        </template>

        <template #body>
            <LazyUNavigationMenu
                :items
                orientation="vertical"
                variant="link"
                :aria-label="$t('nav.label')"
                :ui="{ link: 'min-h-11 text-lg' }"
            />
            <ULink
                :to="site.contact.phoneHref"
                class="mt-4 inline-flex min-h-11 items-center px-2.5 text-lg text-highlighted"
            >
                {{ site.contact.phone }}
            </ULink>
        </template>
    </UHeader>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const { t } = useI18n();

const open = ref(false);

const items = computed(() =>
    site.nav.map((item) => ({ label: t(`nav.${item.key}`), to: item.to })),
);
</script>
