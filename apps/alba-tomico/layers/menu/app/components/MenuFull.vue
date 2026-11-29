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
                        v-for="item in MENU_ITEMS"
                        :key="item"
                        class="relative"
                        :class="item === 'home' && 'wide:hidden'"
                        @mouseenter="hovered = item"
                        @mouseleave="hovered = undefined"
                        @focusin="hovered = item"
                        @focusout="hovered = undefined"
                    >
                        <NuxtLink :to="item === 'home' ? '/' : `/${item}`" @click="leave">
                            {{ $t(`menu.${item}`) }}
                        </NuxtLink>
                        <MenuCarousel
                            v-if="hovered === item"
                            :photos="carousels[item]"
                            class="absolute"
                            :style="{ bottom: '-30%', right: carouselOffset(item) }"
                        />
                    </li>
                </ul>
            </dialog>
        </Teleport>
    </ClientOnly>
</template>

<script setup lang="ts">
import { MENU_ITEMS } from "#layers/genres/shared/constants";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";

const LEAVE_DELAY_MS = 150;

const open = useMenu();
const hovered = ref<keyof MenuPhotos>();

const carousels = await useRequiredFetch<MenuPhotos>("/api/menu");

const dialog = ref<HTMLElement>();
let opener: HTMLElement | null = null;

const onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") open.value = false;
};

watch(open, async (isOpen) => {
    document.getElementById("__nuxt")?.toggleAttribute("inert", isOpen);

    if (isOpen) {
        opener = document.activeElement as HTMLElement | null;
        document.addEventListener("keydown", onKeydown);
        await nextTick();
        dialog.value?.querySelector<HTMLElement>("ul a")?.focus();
        return;
    }

    hovered.value = undefined;
    document.removeEventListener("keydown", onKeydown);
    opener?.focus();
    opener = null;
});

onBeforeUnmount(() => {
    document.removeEventListener("keydown", onKeydown);
    document.getElementById("__nuxt")?.removeAttribute("inert");
});

const leave = () =>
    setTimeout(() => {
        open.value = false;
    }, LEAVE_DELAY_MS);
</script>
