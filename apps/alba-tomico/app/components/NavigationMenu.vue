<template>
    <FullMenu v-if="!isFullMenuOpen" />

    <!-- Painted white over anything, inverted or not, so the difference blend always reads -->
    <nav
        data-theme="default"
        class="fixed inset-0 bottom-auto z-m flex w-full items-center justify-between p-m text-default mix-blend-difference"
    >
        <NuxtLink
            to="/contact"
            class="w-30 cursor-pointer overflow-visible text-m text-nowrap"
            @click="open = false"
        >
            [ {{ $t("menu.contact") }} ]
        </NuxtLink>

        <div class="hidden min-[500px]:block">
            <NuxtLink to="/" class="w-30 cursor-pointer overflow-visible text-m text-nowrap">
                [ {{ $t("meta.title") }} ]
            </NuxtLink>
        </div>

        <button
            type="button"
            class="w-30 cursor-pointer overflow-visible text-right text-m text-nowrap"
            :aria-expanded="isFullMenuOpen"
            @click="open = !isFullMenuOpen"
        >
            [ {{ $t(isFullMenuOpen ? "menu.close" : "menu.menu") }} ]
        </button>
    </nav>
</template>

<script setup lang="ts">
interface Props {
    isFullMenuOpen?: boolean;
}

const { isFullMenuOpen = false } = defineProps<Props>();

const open = useMenu();
</script>
