<template>
    <UHeader
        v-model:open="open"
        mode="drawer"
        :menu="{
            title: $t('nav.menu'),
            description: $t('nav.label'),
            direction: 'top',
            handle: false,
        }"
        :ui="{
            root: 'z-30 bg-default/95 font-sans backdrop-blur-md',
            container: 'gap-6',
            left: 'min-w-0 lg:flex-none',
            right: 'gap-0 lg:flex-none',
            body: 'site-wrap grid gap-6 py-5',
        }"
    >
        <template #left>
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
        </template>

        <UNavigationMenu
            :items
            variant="link"
            color="primary"
            :aria-label="$t('nav.label')"
            :ui="{
                root: 'static',
                content: 'w-full',
                link: 'min-h-11 px-3 py-2',
                linkLabel: 'text-control',
                linkTrailingIcon: 'size-4 text-muted',
                viewportWrapper: 'absolute inset-x-0 top-full flex justify-center',
                viewport:
                    'relative mt-px h-(--reka-navigation-menu-viewport-height) w-[min(72rem,calc(100vw-2rem))] overflow-hidden bg-elevated shadow-panel ring ring-default transition-[height] duration-200 ease-out',
            }"
        >
            <template #people-content>
                <ShellPeoplePanel :menu @search="search" />
            </template>
            <template #books-content>
                <ShellBooksPanel :menu />
            </template>
        </UNavigationMenu>

        <template #right>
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
        </template>

        <template #toggle="{ open: expanded, toggle }">
            <UButton
                color="neutral"
                variant="outline"
                :label="$t('nav.menu')"
                :aria-expanded="expanded"
                class="shrink-0 text-control lg:hidden"
                @click="toggle"
            />
        </template>

        <template #body>
            <form ref="drawer-search" role="search" @submit.prevent="search(query)">
                <UInput
                    v-model="query"
                    type="search"
                    icon="i-lucide-search"
                    size="xl"
                    :placeholder="$t('menu.searchPlaceholder')"
                    :aria-label="$t('menu.search')"
                    class="w-full"
                    variant="search"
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
                <h2 class="mb-1 font-sans text-meta font-semibold text-muted">
                    {{ $t("menu.people.fields") }}
                </h2>
                <ULink
                    v-for="{ field, books } in menu.fields"
                    :key="field"
                    raw
                    :to="{ name: 'libros', query: { ambito: field } }"
                    class="flex min-h-11 items-center justify-between border-b border-default font-sans text-control text-highlighted"
                >
                    {{ $t(`fields.${field}`) }}
                    <span class="text-meta text-muted tabular-nums">{{ books }}</span>
                </ULink>
            </section>

            <ShellSocialIcons class="flex" />
        </template>
    </UHeader>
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

const open = ref(false);
const query = ref("");
const drawerSearch = useTemplateRef<HTMLFormElement>("drawer-search");

// vaul-vue cancels the dialog's own focus on open, which leaves Tab walking the page behind it
watch(drawerSearch, (form) => {
    form?.closest<HTMLElement>("[role='dialog']")?.focus();
});

const search = (term: string): void => {
    const q = term.trim();

    void navigateTo({ name: "nuestros-protagonistas", query: q ? { q } : {} });
};

// UHeader closes its menu on navigation; the field empties with it
watch(
    () => route.fullPath,
    () => {
        query.value = "";
    },
);
</script>
