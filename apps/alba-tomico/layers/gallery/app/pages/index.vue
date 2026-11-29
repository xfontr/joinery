<template>
    <section @mousemove="next">
        <MenuLanding>
            <img
                v-if="photo"
                :src="photo.src"
                :alt="photo.alt"
                :width="photo.width"
                :height="photo.height"
                class="absolute inset-0 h-screen w-screen object-cover"
            />
        </MenuLanding>
    </section>
</template>

<script setup lang="ts">
const THROTTLE = 100;

definePageMeta({ layout: "canvas" });

const photos = await useBackdrop("home");

const location = ref(0);
let lastChange = 0;

const photo = computed(() => photos.value[location.value]);

const next = () => {
    const count = photos.value.length;
    const now = Date.now();

    if (!count || now - lastChange < THROTTLE) return;

    lastChange = now;
    location.value = (location.value + 1) % count;
};
</script>
