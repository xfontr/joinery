<template>
    <section id="opiniones">
        <UContainer class="flex flex-col gap-16 py-24 md:py-32">
            <h2 class="text-4xl/tight md:text-6xl">{{ $t("testimonials.title") }}</h2>
            <div class="grid gap-16 lg:grid-cols-[3fr_2fr]">
                <figure v-if="first" :lang="first.lang" class="flex flex-col gap-6">
                    <blockquote class="text-2xl/snug tracking-tight text-highlighted md:text-4xl">
                        «{{ first.text }}»
                    </blockquote>
                    <figcaption class="text-base text-muted">{{ first.name }}</figcaption>
                </figure>
                <div class="flex flex-col gap-10">
                    <figure
                        v-for="item in others"
                        :key="item.name"
                        :lang="item.lang"
                        class="flex flex-col gap-3 border-t border-default pt-6"
                    >
                        <blockquote class="text-lg">«{{ item.text }}»</blockquote>
                        <figcaption class="text-base text-muted">{{ item.name }}</figcaption>
                    </figure>
                </div>
            </div>
        </UContainer>
    </section>
</template>

<script setup lang="ts">
interface Testimonial {
    name: string;
    /** The language the review was written in, which isn't always the page's. */
    lang: string;
    text: string;
}

interface Props {
    items: Testimonial[];
}

const props = defineProps<Props>();

const first = computed(() => props.items[0]);
const others = computed(() => props.items.slice(1));
</script>
