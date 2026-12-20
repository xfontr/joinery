<template>
    <header
        class="sticky top-0 z-30 border-b border-default bg-default/95 font-sans backdrop-blur-md"
    >
        <div class="site-wrap flex h-16 items-center justify-between gap-6">
            <ULink raw to="/" class="flex min-h-11 items-center gap-3">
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

            <nav :aria-label="$t('nav.label')" class="hidden items-center gap-7 lg:flex">
                <ULink
                    v-for="item in nav"
                    :key="item.key"
                    raw
                    :to="{ name: item.to }"
                    :class="LINK"
                    exact-active-class="border-primary"
                >
                    {{ $t(`nav.${item.key}`) }}
                </ULink>
            </nav>

            <ShellSocialIcons class="hidden items-center lg:flex" />

            <button
                ref="toggle"
                type="button"
                :aria-expanded="open"
                :aria-controls="menuId"
                class="min-h-11 border-[1.5px] border-accented px-3.5 text-control font-medium text-highlighted lg:hidden"
                @click="open = !open"
            >
                {{ $t("nav.menu") }}
            </button>
        </div>

        <div
            v-show="open"
            :id="menuId"
            class="absolute inset-x-0 top-16 border-b border-accented bg-default lg:hidden"
        >
            <nav :aria-label="$t('nav.label')" class="site-wrap flex flex-col items-start pt-3">
                <ULink
                    v-for="item in nav"
                    :key="item.key"
                    raw
                    :to="{ name: item.to }"
                    :class="LINK"
                    exact-active-class="border-primary"
                >
                    {{ $t(`nav.${item.key}`) }}
                </ULink>
            </nav>
            <ShellSocialIcons class="site-wrap flex pb-4" />
        </div>
    </header>
</template>

<script setup lang="ts">
import logo from "~/assets/logo.svg";

const LINK =
    "inline-flex min-h-11 min-w-11 items-center border-b-[1.5px] border-transparent text-control text-highlighted hover:border-primary";

const { site } = useAppConfig();
const route = useRoute();
const router = useRouter();

const nav = site.nav.filter((item) => router.hasRoute(item.to));
const menuId = useId();

const open = ref(false);

watch(
    () => route.fullPath,
    () => {
        open.value = false;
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
