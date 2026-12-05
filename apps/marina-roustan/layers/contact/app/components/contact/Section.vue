<template>
    <section id="contacto" class="bg-elevated">
        <UContainer class="grid gap-16 py-24 md:py-32 lg:grid-cols-[1fr_1.3fr]">
            <div class="flex flex-col gap-8">
                <component :is="`h${level}`" class="text-5xl leading-none md:text-7xl">
                    {{ $t("contact.title") }}
                </component>
                <p class="max-w-sm text-xl">
                    {{ $t("contact.lead") }}
                </p>
                <div class="flex flex-col gap-3 border-t border-default pt-8">
                    <p class="text-base text-muted">{{ $t("contact.direct") }}</p>
                    <div class="flex flex-wrap gap-2">
                        <UButton
                            :to="site.contact.phoneHref"
                            color="neutral"
                            variant="outline"
                            size="lg"
                            :label="$t('actions.callNumber', { phone: site.contact.phone })"
                        />
                        <UButton
                            :to="whatsapp"
                            target="_blank"
                            color="neutral"
                            variant="outline"
                            size="lg"
                            :label="$t('actions.whatsapp')"
                        >
                            <template #trailing>
                                <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                            </template>
                        </UButton>
                    </div>
                </div>
                <p class="text-base">
                    {{ $t("contact.address", site.contact) }} ·
                    <ULink
                        raw
                        :to="site.contact.maps"
                        target="_blank"
                        class="underline underline-offset-4"
                    >
                        {{ $t("actions.directions") }}
                        <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                    </ULink>
                </p>
            </div>
            <slot />
        </UContainer>
    </section>
</template>

<script setup lang="ts">
interface Props {
    level?: 1 | 2;
}

const { level = 2 } = defineProps<Props>();

const { site } = useAppConfig();
const whatsapp = useWhatsApp();
</script>
