<template>
    <header class="relative" @keydown.esc="close">
        <div class="site-wrap flex items-center justify-between gap-x-8 gap-y-4 py-[1.1rem]">
            <ULink
                raw
                :to="$localePath('index')"
                class="inline-flex min-h-11 items-center text-brand font-semibold tracking-brand text-highlighted"
            >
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
            <div class="flex items-center gap-5">
                <ShellLanguageSwitch class="hidden min-[47.5rem]:flex" />
                <BaseCta :to="$localePath(site.contactPage)">{{
                    $t("actions.appointment")
                }}</BaseCta>
                <button
                    ref="toggle"
                    type="button"
                    :aria-expanded="open"
                    :aria-controls="panel"
                    class="min-h-11 min-w-11 shrink-0 px-1 py-[0.7rem] font-semibold min-[47.5rem]:hidden"
                    @click="open = !open"
                >
                    {{ $t("header.menu") }}
                </button>
            </div>
        </div>
        <nav
            v-show="open"
            :id="panel"
            :aria-label="$t('nav.label')"
            class="absolute inset-x-0 top-full z-20 grid border-b border-default bg-default px-5 pt-2 pb-5 min-[47.5rem]:hidden"
        >
            <ULink
                v-for="item in site.nav"
                :key="item.to"
                raw
                :to="$localePath(item.to)"
                :class="MENU_LINK"
            >
                {{ $t(`nav.${item.key}`) }}
            </ULink>
            <ULink raw :to="site.contact.phoneHref" :class="MENU_LINK">
                {{ site.contact.phone }}
            </ULink>
            <ShellLanguageSwitch class="flex border-t border-default pt-1" />
        </nav>
    </header>
</template>

<script setup lang="ts">
const LINK =
    "inline-flex min-h-11 items-center text-highlighted underline-offset-[0.2em] decoration-2 hover:underline";
const MENU_LINK = "border-t border-default py-[0.8rem] text-lead text-highlighted";

const { site } = useAppConfig();
const route = useRoute();

const open = ref(false);
const panel = useId();
const toggle = useTemplateRef("toggle");

const close = () => {
    if (!open.value) return;
    open.value = false;
    toggle.value?.focus();
};

watch(
    () => route.fullPath,
    () => {
        open.value = false;
    },
);
</script>
