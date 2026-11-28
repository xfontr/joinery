<template>
    <div class="fixed inset-0 flex items-center justify-center">
        <article class="flex max-w-68 flex-col gap-s text-center text-m">
            <h1>{{ $t("contact.description") }}</h1>
            <p>{{ $t("contact.location") }}</p>
            <p>{{ $t("contact.inquiries") }}</p>
            <a href="https://www.instagram.com/albatomico/" target="_blank" rel="noopener">
                {{ $t("contact.instagram") }}
            </a>
        </article>
        <img
            v-if="photo"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="absolute inset-0 -z-s h-screen w-screen object-cover"
        />
    </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: "canvas" });

const view = await useView(() => "contact");

const photo = computed(() => view.value?.photos[0]);
</script>
