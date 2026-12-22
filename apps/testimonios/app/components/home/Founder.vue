<template>
    <section class="py-16 sm:py-24">
        <div class="site-wrap grid items-center gap-18 lg:grid-cols-[6fr_5fr]">
            <figure>
                <NuxtImg
                    :src="photo"
                    :alt
                    width="1100"
                    height="803"
                    sizes="100vw lg:640px"
                    format="webp"
                    loading="lazy"
                    class="aspect-[4/3.2] w-full object-cover grayscale sepia-[0.15]"
                />
                <figcaption class="mt-2.5 font-sans text-meta text-muted">{{ caption }}</figcaption>
            </figure>
            <div>
                <p v-if="eyebrow" class="mb-3.5 eyebrow">{{ eyebrow }}</p>
                <h2 class="mb-5.5 text-title">{{ name }}</h2>
                <p class="mb-4 text-lead">{{ lead }}</p>
                <div class="text-muted [&_b]:font-semibold [&_p+p]:mt-3.5">
                    <slot />
                </div>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
interface Props {
    name: string;
    lead: string;
    photo: string;
    alt: string;
    caption: string;
    eyebrow?: string;
}

defineProps<Props>();
</script>
