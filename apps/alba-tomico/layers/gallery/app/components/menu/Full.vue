<template>
    <ClientOnly>
        <Teleport to="#teleports">
            <!-- Non-modal, since showModal() would lift it above the invert overlay -->
            <dialog
                v-if="open"
                ref="dialog"
                open
                aria-modal="true"
                :aria-label="$t('menu.menu')"
                class="fixed inset-0 z-l flex h-screen w-screen flex-col items-center justify-center bg-default text-default"
            >
                <header class="absolute top-m w-full px-m">
                    <MenuBar is-full-menu-open />
                </header>

                <ul class="flex flex-col items-center gap-m text-xl font-black wide:text-xxl">
                    <li
                        v-for="{ item, to, isHome, carouselStyle } in links"
                        :key="item"
                        class="relative"
                        :class="isHome && 'wide:hidden'"
                        @mouseenter="hovered = item"
                        @mouseleave="hovered = undefined"
                        @focusin="hovered = item"
                        @focusout="hovered = undefined"
                    >
                        <NuxtLink :to>
                            {{ $t(`menu.${item}`) }}
                        </NuxtLink>
                        <MenuCarousel
                            v-if="hovered === item"
                            aria-hidden="true"
                            :photos="carousels[item]"
                            class="pointer-events-none absolute"
                            :style="carouselStyle"
                        />
                    </li>
                </ul>
            </dialog>
        </Teleport>
    </ClientOnly>
</template>

<script setup lang="ts">
import { onKeyStroke } from "@vueuse/core";
import { MENU_ITEMS } from "#layers/genres/shared/constants";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";

const open = useMenu();

const links = MENU_ITEMS.map((item) => ({
    item,
    to: item === "home" ? "/" : `/${item}`,
    isHome: item === "home",
    carouselStyle: { bottom: "-30%", right: carouselOffset(item) },
}));

const carousels = await useRequiredFetch<MenuPhotos>("/api/menu");

const idle = ref(false);

onNuxtReady(() => (idle.value = true));

// Warmed before any hover, so a carousel's first frames come from cache
useLoadedPhotos(
    () => (idle.value || open.value ? Object.values(carousels.value).flat() : []),
    CAROUSEL_SIZES,
);

const dialog = useTemplateRef("dialog");
let opener: HTMLElement | null = null;

const hovered = ref<keyof MenuPhotos>();

onKeyStroke(
    "Escape",
    (event) => {
        if (!open.value) return;
        event.preventDefault();
        open.value = false;
    },
    { target: import.meta.client ? document : undefined },
);

watch(open, async (isOpen) => {
    document.getElementById("__nuxt")?.toggleAttribute("inert", isOpen);

    if (isOpen) {
        opener = document.activeElement as HTMLElement | null;
        await nextTick();
        dialog.value?.querySelector<HTMLElement>("ul a")?.focus();
        return;
    }

    hovered.value = undefined;
    opener?.focus();
    opener = null;
});

onBeforeUnmount(() => document.getElementById("__nuxt")?.removeAttribute("inert"));
</script>
