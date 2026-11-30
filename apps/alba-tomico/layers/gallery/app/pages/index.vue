<template>
    <section @mousemove="next">
        <MenuLanding>
            <GenresPhoto
                v-if="photo"
                :photo
                :sizes="PHOTO_SIZES.fullBleed"
                fetchpriority="high"
                class="absolute inset-0 h-screen w-screen object-cover"
            />
        </MenuLanding>
    </section>
</template>

<script setup lang="ts">
const THROTTLE = 100;

definePageMeta({ layout: "canvas" });

const photos = await useBackdrop("home");
const loaded = useLoadedPhotos(photos, PHOTO_SIZES.fullBleed);

const location = ref(0);
let lastChange = 0;

const photo = computed(() => photos.value[location.value]);

// The rotation skips a rendition still loading rather than showing it half drawn
const next = () => {
    const count = photos.value.length;
    const now = Date.now();

    if (!count || now - lastChange < THROTTLE) return;

    const upcoming = nextLoaded(photos.value, location.value, loaded.value);

    if (upcoming === undefined) return;

    lastChange = now;
    location.value = upcoming;
};
</script>
