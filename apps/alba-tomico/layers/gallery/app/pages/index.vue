<template>
    <section @pointermove="flip">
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
import { usePreferredReducedMotion } from "@vueuse/core";

// Pointer travel per photo, in px
const FLIP_EVERY_PX = 60;
// However fast the pointer, a photo stays up at least this long, in ms
const MIN_SHOWN_MS = 100;

definePageMeta({ layout: "canvas" });

const photos = await useBackdrop("home");
const loaded = useLoadedPhotos(photos, PHOTO_SIZES.fullBleed);
const { t } = useI18n();

usePageSeo({ description: t("meta.home"), photo: photos.value[0] });

const current = ref(0);
const photo = computed(() => photos.value[current.value]);
const motion = usePreferredReducedMotion();

let travelled = 0;
let shownAt = -Infinity;

// A fast swipe swaps the whole screen many times a second, which reduced motion opts out of
const flip = ({ movementX, movementY, timeStamp }: PointerEvent) => {
    if (motion.value === "reduce") return;

    travelled += Math.hypot(movementX, movementY);
    if (travelled < FLIP_EVERY_PX || timeStamp - shownAt < MIN_SHOWN_MS) return;

    travelled = 0;
    shownAt = timeStamp;
    current.value = nextLoaded(photos.value, current.value, loaded.value) ?? current.value;
};
</script>
