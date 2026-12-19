<template>
    <section id="ayuda">
        <div class="site-wrap py-18 wide:py-24">
            <h2 class="text-section-sm">{{ $t("concerns.title") }}</h2>
            <ul class="mt-10 grid gap-x-12 gap-y-11 md:grid-cols-2 lg:grid-cols-3">
                <li
                    v-for="item in items"
                    :id="item.anchor"
                    :key="item.anchor"
                    class="scroll-mt-6 target:bg-muted/35 target:ring-12 target:ring-muted/35"
                >
                    <h3 class="mb-1.5 text-item">{{ item.title }}</h3>
                    <p class="text-muted">{{ item.detail }}</p>
                    <BaseMore :to="{ hash: '#contacto' }" class="mt-0.5 -mb-2">
                        {{ $t("actions.tellMe") }}
                    </BaseMore>
                </li>
            </ul>
            <slot />
        </div>
    </section>
</template>

<script setup lang="ts">
interface Concern {
    title: string;
    anchor: string;
    detail: string;
}

interface Props {
    items: Concern[];
}

defineProps<Props>();
</script>
