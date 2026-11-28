<template>
    <slot />

    <FullMenu />

    <nav
        class="pointer-events-auto fixed inset-0 z-m flex w-screen items-center justify-between text-default"
    >
        <NuxtLink to="/contact" class="rotate-90 cursor-pointer text-m">
            {{ $t("menu.contactLanding") }}
        </NuxtLink>

        <h1 class="text-center text-xl font-black uppercase min-[500px]:text-xxl">
            {{ $t("meta.title") }}
        </h1>

        <button
            type="button"
            class="rotate-90 cursor-pointer text-m"
            :aria-expanded="open"
            @click="open = !open"
        >
            {{ $t("menu.menuLanding") }}
        </button>
    </nav>
</template>

<script setup lang="ts">
const open = useMenu();
</script>
