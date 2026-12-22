<template>
    <header
        class="sticky top-0 z-30 border-b border-default bg-default/95 font-sans backdrop-blur-md"
    >
        <div class="site-wrap flex h-16 items-center justify-between gap-6">
            <ULink raw to="/" class="flex min-h-11 min-w-0 items-center gap-3">
                <img :src="logo" alt="" width="32" height="32" class="size-8" />
                <span>
                    <span class="block font-serif text-wordmark font-semibold text-highlighted">
                        {{ $t("site.name") }}
                    </span>
                    <span class="block text-meta text-muted max-sm:hidden">
                        {{ $t("site.tagline") }}
                    </span>
                </span>
            </ULink>

            <UNavigationMenu
                :items
                variant="link"
                color="primary"
                :aria-label="$t('nav.label')"
                class="max-lg:hidden"
                :ui="{
                    root: 'static',
                    content: 'w-full',
                    link: 'min-h-11 px-3 py-2 before:rounded-none',
                    linkLabel: 'text-control',
                    linkTrailingIcon: 'size-4 text-muted',
                    viewportWrapper: 'absolute inset-x-0 top-full flex justify-center',
                    viewport:
                        'relative mt-px h-(--reka-navigation-menu-viewport-height) w-[min(72rem,calc(100vw-2rem))] overflow-hidden rounded-none bg-elevated shadow-[0_24px_48px_rgb(22_19_15/16%)] ring ring-default transition-[height] duration-200 ease-out',
                }"
            >
                <template #people-content>
                    <ShellPeoplePanel :menu @search="search" />
                </template>
                <template #books-content>
                    <ShellBooksPanel :menu />
                </template>
            </UNavigationMenu>

            <form role="search" class="hidden xl:block" @submit.prevent="search(query)">
                <UInput
                    v-model="query"
                    type="search"
                    icon="i-lucide-search"
                    :placeholder="$t('menu.searchPlaceholder')"
                    :aria-label="$t('menu.search')"
                    size="xl"
                    class="w-52"
                    :ui="{ base: 'bg-elevated' }"
                />
            </form>

            <ShellSocialIcons class="hidden items-center lg:flex" />

            <button
                ref="toggle"
                type="button"
                :aria-expanded="open"
                :aria-controls="menuId"
                class="min-h-11 shrink-0 border-[1.5px] border-accented px-3.5 text-control font-medium text-highlighted lg:hidden"
                @click="open = !open"
            >
                {{ $t("nav.menu") }}
            </button>
        </div>

        <div
            v-show="open"
            :id="menuId"
            class="absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-accented bg-default lg:hidden"
        >
            <div class="site-wrap grid gap-6 py-5">
                <form role="search" @submit.prevent="search(query)">
                    <UInput
                        v-model="query"
                        type="search"
                        icon="i-lucide-search"
                        size="xl"
                        :placeholder="$t('menu.searchPlaceholder')"
                        :aria-label="$t('menu.search')"
                        class="w-full"
                        :ui="{ base: 'bg-elevated ring-[1.5px]' }"
                    />
                </form>

                <nav :aria-label="$t('nav.label')" class="grid">
                    <ULink
                        v-for="item in items"
                        :key="item.to"
                        raw
                        :to="item.to"
                        class="flex min-h-11 items-center border-b border-default font-serif text-subtitle text-highlighted"
                        active-class="text-primary"
                    >
                        {{ item.label }}
                    </ULink>
                </nav>

                <section v-if="menu?.fields.length">
                    <h2 class="mb-1 text-meta font-semibold text-muted">
                        {{ $t("menu.people.fields") }}
                    </h2>
                    <ULink
                        v-for="{ field, books } in menu.fields"
                        :key="field"
                        raw
                        :to="{ name: 'libros', query: { ambito: field } }"
                        class="flex min-h-11 items-center justify-between border-b border-default text-control text-highlighted"
                    >
                        {{ $t(`fields.${field}`) }}
                        <span class="text-meta text-muted tabular-nums">{{ books }}</span>
                    </ULink>
                </section>

                <ShellSocialIcons class="flex" />
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import logo from "~/assets/logo.svg";

// The nav keys whose link opens a panel on a wide screen
const PANELS: Record<string, string> = { protagonists: "people", books: "books" };

const { site } = useAppConfig();
const { t } = useI18n();
const route = useRoute();
const router = useRouter();

const { data: menu } = await useSiteMenu();

const items = computed(() =>
    site.nav
        .filter((item) => router.hasRoute(item.to))
        .map((item): NavigationMenuItem & { to: string } => ({
            label: t(`nav.${item.key}`),
            to: router.resolve({ name: item.to }).path,
            slot: PANELS[item.key] as NavigationMenuItem["slot"],
        })),
);

const menuId = useId();
const open = ref(false);
const query = ref("");

const search = (term: string): void => {
    const q = term.trim();

    void navigateTo({ name: "nuestros-protagonistas", query: q ? { q } : {} });
};

watch(
    () => route.fullPath,
    () => {
        open.value = false;
        query.value = "";
    },
);

const toggle = useTemplateRef("toggle");

const closeOnEscape = (event: KeyboardEvent): void => {
    if (event.key !== "Escape" || !open.value) return;

    open.value = false;
    toggle.value?.focus();
};

onMounted(() => addEventListener("keydown", closeOnEscape));
onBeforeUnmount(() => removeEventListener("keydown", closeOnEscape));
</script>
