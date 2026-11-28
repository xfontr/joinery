<template>
    <div class="p-m">
        <header class="mb-l">
            <nav class="flex flex-wrap gap-m text-m" :aria-label="$t('menu.menu')">
                <NuxtLink v-for="item in MENU" :key="item" :to="item === 'home' ? '/' : `/${item}`">
                    [ {{ $t(`menu.${item}`) }} ]
                </NuxtLink>
                <NuxtLink to="/contact">[ {{ $t("menu.contact") }} ]</NuxtLink>
            </nav>
        </header>

        <main>
            <slot />
        </main>
    </div>
</template>

<script setup lang="ts">
const MENU = ["home", "work", "editorial", "travel", "still-life"] as const;
</script>
