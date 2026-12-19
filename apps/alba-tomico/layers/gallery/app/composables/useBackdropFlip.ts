import { usePreferredReducedMotion } from "@vueuse/core";
import type { Ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";

// A photo stays up at least this long while the pointer moves, in ms
const MIN_SHOWN_MS = 100;

/** The backdrop photo a moving pointer flips through, skipping any not yet decoded. */
export const useBackdropFlip = (
    photos: Ref<Photo[]>,
    loaded: Readonly<Ref<ReadonlySet<string>>>,
) => {
    const current = ref(0);
    const photo = computed(() => photos.value[current.value]);
    const motion = usePreferredReducedMotion();

    let shownAt = -Infinity;

    // A fast swipe swaps the whole screen many times a second, which reduced motion opts out of
    const flip = ({ timeStamp }: PointerEvent) => {
        if (motion.value === "reduce" || timeStamp - shownAt < MIN_SHOWN_MS) return;

        shownAt = timeStamp;
        current.value = nextLoaded(photos.value, current.value, loaded.value) ?? current.value;
    };

    return { photo, flip };
};
