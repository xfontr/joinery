<template>
    <div class="h-20 md:hidden" aria-hidden="true" />
    <nav
        :aria-label="$t('callBar.label')"
        :inert="!shown"
        class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 gap-2 border-t border-default bg-default p-3 transition-transform duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden"
        :class="shown ? 'translate-y-0' : 'translate-y-full'"
    >
        <ULink raw :to="site.contact.phoneHref" :class="[PILL, OUTLINE]">
            {{ $t("actions.call") }}
        </ULink>
        <ULink raw :to="whatsapp" target="_blank" :class="[PILL, OUTLINE]">
            {{ $t("actions.whatsapp") }}
            <span class="sr-only">{{ $t("a11y.newTab") }}</span>
        </ULink>
        <ULink raw to="#contacto" class="bg-inverted text-inverted" :class="[PILL]">
            {{ $t("actions.write") }}
        </ULink>
    </nav>
</template>

<script setup lang="ts">
const PILL =
    "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-[0.6rem] text-base/copy font-semibold";
const OUTLINE = "text-highlighted ring-[1.5px] ring-inverted ring-inset";

const { site } = useAppConfig();
const whatsapp = useWhatsApp();

// Past this share of the viewport the hero, with its own buttons, has scrolled away
const HERO_SHARE = 0.6;

const shown = ref(false);
const onScroll = () => {
    shown.value = window.scrollY > window.innerHeight * HERO_SHARE;
};

onMounted(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
});
onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));
</script>
