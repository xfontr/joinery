<template>
    <UDashboardGroup unit="rem">
        <a
            href="#content"
            class="sr-only z-50 bg-primary text-sm font-semibold text-inverted focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-3"
            >{{ $t("app.skipLink") }}</a
        >

        <UDashboardSidebar
            id="dashboard"
            resizable
            collapsible
            :default-size="15"
            :min-size="12"
            :max-size="20"
            :collapsed-size="3.5"
            toggle-side="right"
            :ui="{
                root: 'surface-ink min-h-0 border-e border-default',
                content: 'surface-ink lg:hidden',
                header: 'h-14 px-3',
                body: 'gap-4 px-3 py-0 pb-4',
                footer: 'flex-col items-stretch gap-0 border-t border-default p-0 sm:px-0',
            }"
        >
            <template #header="{ collapsed }">
                <NuxtLink
                    v-if="!collapsed"
                    to="/"
                    class="min-w-0 flex-1 ps-2 font-display text-xl text-highlighted italic"
                >
                    {{ $t("pageHeader.wordmark") }}
                </NuxtLink>
                <!-- The mobile menu renders this header too, where collapsing the hidden rail does nothing -->
                <UDashboardSidebarCollapse
                    color="neutral"
                    class="text-muted max-lg:hidden"
                    :class="collapsed && 'mx-auto'"
                />
            </template>

            <template #default="{ collapsed }">
                <UDashboardSearchButton
                    :collapsed
                    color="neutral"
                    :variant="collapsed ? 'ghost' : 'outline'"
                    size="sm"
                    class="text-sm font-normal text-muted"
                    :class="
                        collapsed
                            ? 'h-9 w-full px-2 hover:text-highlighted'
                            : 'bg-elevated ring-default'
                    "
                    :ui="{ leadingIcon: collapsed ? 'size-4' : 'size-3.5' }"
                />

                <!-- It hands every nested list's open state to one v-model, so it stays uncontrolled
                     and remounts only when the route unfolds a different app or page -->
                <UNavigationMenu
                    data-rail
                    :key="unfolded"
                    :items="rail"
                    :collapsed
                    orientation="vertical"
                    color="neutral"
                    variant="link"
                    highlight
                    highlight-color="primary"
                    trailing-trigger
                    popover
                    :ui="{
                        link: 'h-9 gap-2.5 px-2 py-0 font-normal text-muted hover:text-highlighted data-active:font-medium data-active:text-highlighted',
                        linkLeadingIcon: 'size-4',
                        linkTrailingIcon: 'size-3.5',
                        childLink: 'h-8 items-center gap-2 py-0 text-sm',
                        childLinkIcon: 'size-3.5',
                        linkTrailingBadge:
                            'bg-transparent px-0 font-mono text-xs text-muted ring-0',
                    }"
                    :aria-label="$t('app.dev.navLabel')"
                />
            </template>

            <template #footer="{ collapsed }">
                <PersonalSiteLink :collapsed />

                <div
                    class="flex w-full items-center gap-1 px-3 py-2"
                    :class="collapsed && 'flex-col'"
                >
                    <UColorModeButton
                        :label="collapsed ? undefined : $t('app.dev.colorMode')"
                        color="neutral"
                        variant="ghost"
                        size="xs"
                        class="text-muted"
                        :ui="{ leadingIcon: 'size-3.5' }"
                    />

                    <UButton
                        :to="repoUrl"
                        target="_blank"
                        icon="i-simple-icons-github"
                        color="neutral"
                        variant="ghost"
                        size="xs"
                        :label="collapsed ? undefined : $t('app.dev.source')"
                        :ui="{ leadingIcon: 'size-3.5' }"
                        class="text-muted"
                        :class="!collapsed && 'ml-auto'"
                        :aria-label="$t('app.dev.sourceLabel')"
                    />
                </div>
            </template>
        </UDashboardSidebar>

        <UDashboardSearch
            v-model:open="search.open.value"
            :groups="search.groups.value"
            :loading="search.loading.value"
            :placeholder="$t('app.dev.search')"
        />

        <!-- The status bar spans this column, so it starts where the rail ends at any width -->
        <div class="relative flex min-w-0 flex-1 flex-col">
            <main id="content" tabindex="-1" class="flex min-h-0 flex-1 flex-col outline-none">
                <slot />
            </main>
            <StatusBar :collected :items="statusItems" />
        </div>
    </UDashboardGroup>
</template>

<script setup lang="ts">
import "#layers/design/app/assets/main.css";

const {
    public: { repoUrl },
} = useRuntimeConfig();

const { figures, collected } = useShellFigures();
const { apps, menus, items: rail, unfolded } = useRailEntries(figures);

const railElement = () => document.querySelector<HTMLElement>("[data-rail]");
let focusInRail = false;

watch(unfolded, () => (focusInRail = railElement()?.contains(document.activeElement) ?? false), {
    flush: "pre",
});
watch(
    unfolded,
    () => {
        if (focusInRail)
            railElement()?.querySelector<HTMLElement>("[aria-current='page']")?.focus();
    },
    { flush: "post" },
);
const statusItems = useStatusItems(figures);
const search = useShellSearch(apps, menus.projects);
</script>
