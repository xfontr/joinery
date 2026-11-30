<template>
    <MenuFull v-if="!isFullMenuOpen" />

    <!-- Painted white over anything, inverted or not, so the difference blend always reads -->
    <nav
        data-theme="default"
        class="fixed inset-0 bottom-auto z-m flex w-full items-center justify-between p-m text-default mix-blend-difference"
    >
        <NuxtLink to="/contact" class="w-30 text-m text-nowrap bracketed" @click="knock">
            {{ $t("menu.contact") }}
        </NuxtLink>

        <div class="hidden wide:block">
            <NuxtLink to="/" class="text-m text-nowrap bracketed">{{ $t("meta.title") }}</NuxtLink>
        </div>

        <button
            type="button"
            class="w-30 text-right text-m text-nowrap bracketed"
            :aria-expanded="isFullMenuOpen"
            @click="open = !isFullMenuOpen"
        >
            {{ $t(isFullMenuOpen ? "menu.close" : "menu.menu") }}
        </button>
    </nav>
</template>

<script setup lang="ts">
import { usePreferredReducedMotion } from "@vueuse/core";

interface Props {
    isFullMenuOpen?: boolean;
}

const { isFullMenuOpen = false } = defineProps<Props>();

const open = useMenu();
const route = useRoute();
const motion = usePreferredReducedMotion();

// Contact already shown: the link can't go anywhere, so the page knocks against the strip's end
const knock = () => {
    if (isFullMenuOpen || route.path !== "/contact" || motion.value === "reduce") return;

    document.startViewTransition?.({ update: () => {}, types: ["bump"] });
};
</script>
