<template>
    <UFooter class="bg-inverted text-inverted">
        <template #top>
            <UContainer class="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
                <div class="flex flex-col items-start gap-2">
                    <p class="text-xl font-medium">{{ $t("site.name") }}</p>
                    <p>{{ $t("site.role") }}</p>
                    <p class="text-sm">{{ $t("site.credentials") }}</p>
                    <UButton
                        :to="site.contactPage"
                        color="secondary"
                        :label="$t('actions.appointment')"
                        class="mt-4"
                    />
                </div>
                <div class="flex flex-col">
                    <p class="font-medium">{{ $t("footer.practice") }}</p>
                    <p>{{ site.contact.address }}</p>
                    <p>{{ site.contact.city }}</p>
                    <ULink
                        raw
                        :to="site.contact.maps"
                        target="_blank"
                        class="inline-flex min-h-11 items-center underline"
                    >
                        {{ $t("actions.directions") }}
                        <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                    </ULink>
                </div>
                <div class="flex flex-col items-start">
                    <p class="font-medium">{{ $t("footer.contact") }}</p>
                    <ULink
                        raw
                        :to="site.contact.phoneHref"
                        class="inline-flex min-h-11 items-center"
                        >{{ site.contact.phone }}</ULink
                    >
                    <ULink
                        raw
                        :to="whatsapp"
                        target="_blank"
                        class="inline-flex min-h-11 items-center"
                    >
                        {{ $t("actions.whatsapp") }}
                        <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                    </ULink>
                    <ULink
                        raw
                        :to="`mailto:${site.contact.email}`"
                        class="inline-flex min-h-11 items-center"
                    >
                        {{ site.contact.email }}
                    </ULink>
                </div>
                <nav :aria-label="$t('footer.label')" class="flex flex-col items-start">
                    <p class="font-medium">{{ $t("footer.web") }}</p>
                    <ULink
                        v-for="item in site.nav"
                        :key="item.to"
                        raw
                        :to="item.to"
                        class="inline-flex min-h-11 items-center"
                    >
                        {{ $t(`nav.${item.key}`) }}
                    </ULink>
                    <ULink raw :to="site.contactPage" class="inline-flex min-h-11 items-center">{{
                        $t("nav.contact")
                    }}</ULink>
                </nav>
            </UContainer>
        </template>

        <template #left>
            <p class="text-sm">{{ $t("footer.copyright", { year }) }}</p>
        </template>

        <template #right>
            <ULink
                v-for="item in site.legal"
                :key="item.to"
                raw
                :to="item.to"
                class="inline-flex min-h-11 items-center text-sm"
            >
                {{ $t(`nav.${item.key}`) }}
            </ULink>
            <p class="text-sm">{{ $t("footer.cookies") }}</p>
        </template>
    </UFooter>
</template>

<script setup lang="ts">
const { site } = useAppConfig();
const whatsapp = useWhatsApp();
const year = new Date().getFullYear();
</script>
