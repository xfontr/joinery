<template>
    <UPageSection id="ayuda" :title="$t('concerns.title')">
        <ul class="grid gap-x-14 gap-y-12 md:grid-cols-2">
            <li
                v-for="item in anchored"
                :id="item.anchor"
                :key="item.title"
                class="flex scroll-mt-24 flex-col items-start gap-3"
            >
                <h3 class="text-2xl">{{ item.title }}</h3>
                <p>{{ item.detail }}</p>
                <ULink
                    to="#contacto"
                    class="inline-flex min-h-11 items-center font-semibold text-primary"
                >
                    {{ $t("actions.tellMe") }} <span aria-hidden="true">→</span>
                </ULink>
            </li>
        </ul>
        <slot />
    </UPageSection>
</template>

<script setup lang="ts">
import slugify from "@sindresorhus/slugify";

interface Concern {
    title: string;
    detail: string;
}

interface Props {
    items: Concern[];
}

const props = defineProps<Props>();

const anchored = computed(() =>
    props.items.map((item) => ({ ...item, anchor: `tema-${slugify(item.title)}` })),
);
</script>
