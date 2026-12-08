<template>
    <footer data-dark="footer" class="pt-20 pb-8 text-base/loose">
        <div class="site-wrap">
            <div
                class="grid gap-10 sm:grid-cols-3 min-[62.5rem]:grid-cols-[1.6fr_repeat(3,1fr)] min-[62.5rem]:gap-12"
            >
                <div class="sm:col-span-full min-[62.5rem]:col-span-1">
                    <p class="mb-2 text-brand-lg font-semibold tracking-brand text-highlighted">
                        {{ $t("site.name") }}
                    </p>
                    <p>{{ $t("site.role") }}</p>
                    <p class="mt-1 text-fine/loose">{{ $t("site.credentials") }}</p>
                    <BaseCta :to="$localePath(site.contactPage)" variant="light" class="mt-6">
                        {{ $t("actions.appointment") }}
                    </BaseCta>
                </div>
                <div>
                    <p :class="LABEL">{{ $t("footer.practice") }}</p>
                    <p>{{ site.contact.address }}</p>
                    <p>{{ site.contact.city }}</p>
                    <p>
                        <ULink raw :to="site.contact.maps" target="_blank" :class="LINK">
                            {{ $t("actions.directions") }}
                            <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                        </ULink>
                    </p>
                </div>
                <div>
                    <p :class="LABEL">{{ $t("footer.contact") }}</p>
                    <p>
                        <ULink raw :to="site.contact.phoneHref" :class="LINK">
                            {{ site.contact.phone }}
                        </ULink>
                    </p>
                    <p>
                        <ULink raw :to="whatsapp" target="_blank" :class="LINK">
                            {{ $t("footer.whatsapp") }}
                            <span class="sr-only">{{ $t("a11y.newTab") }}</span>
                        </ULink>
                    </p>
                    <p>
                        <ULink raw :to="`mailto:${site.contact.email}`" :class="LINK">
                            {{ site.contact.email }}
                        </ULink>
                    </p>
                </div>
                <nav :aria-label="$t('footer.label')">
                    <p :class="LABEL">{{ $t("footer.web") }}</p>
                    <p v-for="item in site.nav" :key="item.to">
                        <ULink raw :to="$localePath(item.to)" :class="LINK">
                            {{ $t(`nav.${item.key}`) }}
                        </ULink>
                    </p>
                    <p>
                        <ULink raw :to="$localePath(site.contactPage)" :class="LINK">
                            {{ $t("nav.contact") }}
                        </ULink>
                    </p>
                </nav>
            </div>
            <div
                class="mt-16 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-default pt-6 text-fine/loose"
            >
                <p>{{ $t("footer.copyright", { year }) }}</p>
                <ULink
                    v-for="item in site.legal"
                    :key="item.to"
                    raw
                    :to="$localePath(item.to)"
                    :class="LINK"
                >
                    {{ $t(`nav.${item.key}`) }}
                </ULink>
                <p>{{ $t("footer.cookies") }}</p>
            </div>
        </div>
    </footer>
</template>

<script setup lang="ts">
const LABEL = "mb-3 text-label font-semibold tracking-label text-highlighted uppercase";
const LINK = "inline-flex min-h-11 items-center text-highlighted hover:underline";

const { site } = useAppConfig();
const whatsapp = useWhatsApp();
const year = new Date().getFullYear();
</script>
