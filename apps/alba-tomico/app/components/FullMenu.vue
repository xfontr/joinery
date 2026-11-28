<template>
    <ClientOnly>
        <Teleport to="#teleports">
            <section
                v-if="open"
                ref="dialog"
                role="dialog"
                aria-modal="true"
                :aria-label="$t('menu.menu')"
                class="fixed inset-0 z-l flex h-screen w-screen flex-col items-center justify-center bg-default text-default"
            >
                <header class="absolute top-m w-full px-m">
                    <NavigationMenu is-full-menu-open />
                </header>

                <ul
                    class="flex flex-col items-center gap-m text-xl font-black min-[500px]:text-xxl"
                >
                    <li
                        v-for="item in MENU"
                        :key="item"
                        class="relative"
                        :class="item === 'home' && 'min-[500px]:hidden'"
                        @mouseenter="hovered = item"
                        @mouseleave="hovered = undefined"
                        @focusin="hovered = item"
                        @focusout="hovered = undefined"
                    >
                        <NuxtLink :to="item === 'home' ? '/' : `/${item}`" @click="leave">
                            {{ $t(`menu.${item}`) }}
                        </NuxtLink>
                        <SingleCarousel
                            v-if="hovered === item"
                            :photos="frontals[item]"
                            class="absolute"
                            :style="{ bottom: '-30%', right: carouselOffset(item) }"
                        />
                    </li>
                </ul>
            </section>
        </Teleport>
    </ClientOnly>
</template>

<script setup lang="ts">
import type { Photo } from "#shared/types/Photo";
import type { ViewName } from "#shared/types/View";

const MENU: ViewName[] = ["home", "work", "editorial", "travel", "still-life"];
const LEAVE_DELAY_MS = 150;

const open = useMenu();
const hovered = ref<ViewName>();

const views = await Promise.all(MENU.map((item) => useView(() => item)));

const frontals = computed(
    () =>
        Object.fromEntries(
            views.map((view, order) => {
                const { photos = [], projects = [] } = view.value ?? {};
                const featured = projects.flatMap((project) =>
                    project.photos.filter((photo) => photo.featured),
                );

                return [MENU[order], projects.length ? featured : photos];
            }),
        ) as Partial<Record<ViewName, Photo[]>>,
);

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
