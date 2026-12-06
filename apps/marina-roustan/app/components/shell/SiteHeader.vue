<template>
    <header>
        <div class="site-wrap flex items-center justify-between gap-x-8 gap-y-4 py-[1.1rem]">
            <ULink raw :to="$localePath('index')" :class="BRAND">
                {{ $t("site.name") }}
            </ULink>
            <nav :aria-label="$t('nav.label')" class="mr-4 ml-auto hidden gap-9 min-[47.5rem]:flex">
                <ULink
                    v-for="item in site.nav"
                    :key="item.to"
                    raw
                    :to="$localePath(item.to)"
                    :class="LINK"
                    active-class="underline"
                >
                    {{ $t(`nav.${item.key}`) }}
                </ULink>
            </nav>
            <div class="hidden items-center gap-5 min-[47.5rem]:flex">
                <ShellLanguageSwitch class="flex" />
                <BaseCta :to="$localePath(site.contactPage)">{{
                    $t("actions.appointment")
                }}</BaseCta>
            </div>
            <USlideover
                v-model:open="open"
                side="right"
                :ui="{ content: PANEL, overlay: 'hidden' }"
                :title="$t('header.menu')"
            >
                <button type="button" :class="TOGGLE" class="min-[47.5rem]:hidden">
                    {{ $t("header.menu") }}
                </button>

                <template #content="{ close }">
                    <div class="site-wrap flex w-full items-center justify-between py-[1.1rem]">
                        <ULink raw :to="$localePath('index')" :class="BRAND">
                            {{ $t("site.name") }}
                        </ULink>
                        <button type="button" :class="TOGGLE" @click="close">
                            {{ $t("header.close") }}
                        </button>
                    </div>

                    <nav
                        :aria-label="$t('nav.label')"
                        class="site-wrap flex w-full flex-1 flex-col items-end justify-end gap-2 overflow-y-auto pb-8"
                    >
                        <ULink
                            raw
                            :to="$localePath('index')"
                            :class="MENU_LINK"
                            exact-active-class="underline"
                        >
                            {{ $t("nav.home") }}
                        </ULink>
                        <ULink
                            v-for="item in site.nav"
                            :key="item.to"
                            raw
                            :to="$localePath(item.to)"
                            :class="MENU_LINK"
                            active-class="underline"
                        >
                            {{ $t(`nav.${item.key}`) }}
                        </ULink>
                    </nav>

                    <div
                        class="site-wrap flex w-full flex-col items-end gap-3 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
                    >
                        <BaseCta :to="$localePath(site.contactPage)">{{
                            $t("actions.appointment")
                        }}</BaseCta>
                        <ULink raw :to="site.contact.phoneHref" :class="LINK">
                            {{ site.contact.phone }}
                        </ULink>
                        <ShellLanguageSwitch class="flex" />
                    </div>
                </template>
            </USlideover>
        </div>
    </header>
</template>

<script setup lang="ts">
const PANEL = [
    "max-w-none divide-y-0 shadow-none ring-0 sm:max-w-none motion-reduce:animate-none",
    "data-[state=open]:animate-[slide-in-from-right_320ms_cubic-bezier(0.16,1,0.3,1)]",
    "data-[state=closed]:animate-[slide-out-to-right_240ms_cubic-bezier(0.7,0,0.84,0)]",
].join(" ");
const BRAND =
    "inline-flex min-h-11 items-center text-brand font-semibold tracking-brand text-highlighted";
const LINK =
    "inline-flex min-h-11 items-center text-highlighted underline-offset-[0.2em] decoration-2 hover:underline";
const TOGGLE = "min-h-11 min-w-11 shrink-0 px-1 py-[0.7rem] font-semibold text-highlighted";
const MENU_LINK =
    "inline-flex min-h-11 items-center text-section-sm font-medium tracking-brand text-highlighted underline-offset-[0.15em] decoration-2 hover:underline";

const { site } = useAppConfig();
const route = useRoute();

const open = ref(false);

watch(
    () => route.fullPath,
    () => {
        open.value = false;
    },
);
</script>
