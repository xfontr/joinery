<template>
    <footer data-dark class="py-8 font-sans text-caption text-muted">
        <div class="site-wrap flex flex-wrap items-center justify-between gap-3">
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
        </div>
    </footer>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const year = new Date().getFullYear();
</script>
