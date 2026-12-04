<template>
    <div class="h-20 md:hidden" aria-hidden="true" />
    <nav
        :aria-label="$t('callBar.label')"
        :inert="!shown"
        class="fixed inset-x-0 bottom-0 z-10 grid grid-cols-3 gap-2 border-t border-default bg-default p-3 transition-transform duration-300 md:hidden"
        :class="shown ? 'translate-y-0' : 'translate-y-full'"
    >
        <UButton
            :to="site.contact.phoneHref"
            variant="outline"
            color="neutral"
            :label="$t('actions.call')"
            block
        />
        <UButton
            :to="whatsapp"
            target="_blank"
            variant="outline"
            color="neutral"
            :label="$t('actions.whatsapp')"
            block
        >
            <template #trailing>
                <span class="sr-only">{{ $t("a11y.newTab") }}</span>
            </template>
        </UButton>
        <UButton to="#contacto" color="secondary" :label="$t('actions.write')" block />
    </nav>
</template>

<script setup lang="ts">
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
