<template>
    <section class="relative h-screen" @mousemove="next">
        <h1 class="sr-only">Alba Tomico</h1>
        <img
            v-if="photo"
            :src="photo.src"
            :alt="photo.alt"
            :width="photo.width"
            :height="photo.height"
            class="absolute inset-0 h-screen w-screen object-cover"
        />
        <nav class="absolute inset-0 z-s flex items-center justify-between p-m text-l font-black">
            <NuxtLink to="/work">{{ $t("menu.menuLanding") }}</NuxtLink>
            <NuxtLink to="/contact">{{ $t("menu.contactLanding") }}</NuxtLink>
        </nav>
    </section>
</template>

<script setup lang="ts">
const THROTTLE = 100;

definePageMeta({ layout: "canvas" });

const view = await useView(() => "home");

const location = ref(0);
let lastChange = 0;

const photo = computed(() => view.value?.photos[location.value]);

const next = () => {
    const count = view.value?.photos.length ?? 0;
    const now = Date.now();

    if (!count || now - lastChange < THROTTLE) return;

    lastChange = now;
    location.value = (location.value + 1) % count;
};
</script>
