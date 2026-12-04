import { usePreferredReducedMotion } from "@vueuse/core";
import type { Ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";

// Pointer travel per photo, in px
const FLIP_EVERY_PX = 60;
// However fast the pointer, a photo stays up at least this long, in ms
const MIN_SHOWN_MS = 100;

/** The backdrop photo a moving pointer flips through, skipping any not yet decoded. */
export const useBackdropFlip = (
    photos: Ref<Photo[]>,
    loaded: Readonly<Ref<ReadonlySet<string>>>,
) => {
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

    return { photo, flip };
};
