<template>
    <section class="border-b border-default">
        <UContainer class="pt-6 pb-10 md:pt-10 lg:pb-12">
            <UBreadcrumb
                :items="[
                    {
                        label: $t('pageIntro.home'),
                        to: { name: 'index' },
                    },
                    ...breadcrumbs,
                ]"
                class="mb-6 md:mb-8"
            />
            <div v-if="$slots.aside" class="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
                <div class="lg:col-span-7">
                    <slot />
                </div>
                <div class="self-end lg:col-span-5">
                    <slot name="aside" />
                </div>
            </div>
            <slot v-else />
        </UContainer>
    </section>
</template>

<script setup lang="ts">
import type { BreadcrumbItem } from "@nuxt/ui";

interface Props {
    breadcrumbs: BreadcrumbItem[];
}

defineProps<Props>();
</script>
