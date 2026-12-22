<template>
    <section id="contacto" data-dark class="py-16 sm:py-24">
        <div class="site-wrap grid gap-12 lg:grid-cols-[6fr_5fr] lg:gap-18">
            <div>
                <p class="mb-3.5 eyebrow">{{ $t("contact.eyebrow") }}</p>
                <component :is="`h${level}`" class="text-title">
                    {{ $t("contact.title") }}
                </component>
                <p class="mt-3.5 max-w-measure-narrow text-muted">{{ $t("contact.lead") }}</p>
                <ULink
                    raw
                    :to="site.contact.phoneHref"
                    class="mt-8 mb-6 inline-block min-h-11 border-b-2 border-primary font-serif text-phone"
                >
                    {{ site.contact.phone }}
                </ULink>
                <p class="font-sans text-body">
                    <ULink
                        raw
                        :to="`mailto:${site.contact.email}`"
                        class="inline-flex min-h-11 items-center hover:underline"
                    >
                        {{ site.contact.email }}
                    </ULink>
                    <br />
                    {{ site.contact.address }}
                </p>
            </div>
            <div class="flex flex-col gap-6 bg-elevated p-6 sm:p-9">
                <FormReplyNotice
                    :title="$t('formReplyNotice.title')"
                    :description="$t('formReplyNotice.description')"
                />
                <ContactForm :level="level === 1 ? 2 : 3" />
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
interface Props {
    /** The band's heading level: 1 when it is the page, 2 when it closes a longer one. */
    level?: 1 | 2;
}

const { level = 2 } = defineProps<Props>();

const { site } = useAppConfig();
</script>
