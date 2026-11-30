<template>
    <slot />

    <MenuFull />

    <nav
        class="pointer-events-auto fixed inset-0 z-m flex w-screen items-center justify-between text-default"
    >
        <NuxtLink to="/contact" class="rotate-90 text-m">
            {{ $t("menu.contactLanding") }}
        </NuxtLink>

        <h1
            class="text-center text-xl font-black uppercase wide:text-xxl"
            :class="rises && 'motion-safe:animate-rise'"
        >
            {{ $t("meta.title") }}
        </h1>

        <button type="button" class="rotate-90 text-m" :aria-expanded="open" @click="open = !open">
            {{ $t("menu.menuLanding") }}
        </button>
    </nav>
</template>

<script setup lang="ts">
const open = useMenu();

// Only where the visit starts: coming back here mid-visit, it would replay under the page's pan
const rises = import.meta.server || useNuxtApp().isHydrating;
</script>
