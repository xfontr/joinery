<template>
    <UFooter
        data-dark
        class="font-sans text-caption text-muted"
        :ui="{
            container: 'flex flex-wrap items-center justify-between gap-3 lg:py-8',
            left: 'order-1 m-0 min-w-0 justify-start lg:flex-none',
            right: 'order-2 min-w-0 justify-start lg:flex-none',
        }"
    >
        <template #left>
            <p class="flex flex-wrap items-center">
                {{ $t("site.copyright", { year }) }}
                <span aria-hidden="true" class="px-1.5">·</span>
                <ULink
                    raw
                    to="/aviso-legal/"
                    class="inline-flex min-h-11 items-center hover:text-highlighted hover:underline"
                >
                    {{ $t("site.legal") }}
                </ULink>
            </p>
        </template>

        <template #right>
            <ul :aria-label="$t('nav.social')" class="flex flex-wrap items-center">
                <li v-for="(item, index) in site.social" :key="item.to" class="flex items-center">
                    <span v-if="index > 0" aria-hidden="true" class="px-1.5">·</span>
                    <ULink
                        raw
                        :to="item.to"
                        target="_blank"
                        :aria-label="$t('a11y.newTab', { label: item.label })"
                        class="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-highlighted hover:underline"
                    >
                        {{ item.label }}
                    </ULink>
                </li>
            </ul>
        </template>
    </UFooter>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const year = new Date().getFullYear();
</script>
