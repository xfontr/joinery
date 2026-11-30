import { useTimeoutFn } from "@vueuse/core";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";

// Long enough to cross the gap between two items without the card blinking out
const HIDE_DELAY_MS = 120;

/**
 * The full menu's hover card. It rests at the hovered item's `[data-anchor]`, where the old site
 * placed each item's carousel, and glides from one item's place to the next.
 */
export const useMenuCard = () => {
    const shown = ref<keyof MenuPhotos>();
    const corner = ref({ x: 0, y: 0 });
    const gliding = ref(false);

    const hiding = useTimeoutFn(() => (shown.value = undefined), HIDE_DELAY_MS, {
        immediate: false,
    });

    const show = (item: keyof MenuPhotos, event: Event) => {
        hiding.stop();
        const anchor = (event.currentTarget as HTMLElement).querySelector("[data-anchor]");

        if (!anchor) return;

        const { right, bottom } = anchor.getBoundingClientRect();

        gliding.value = shown.value !== undefined;
        corner.value = { x: right, y: bottom };
        shown.value = item;
    };

    const place = computed(() => ({
        transform: `translate(${corner.value.x}px, ${corner.value.y}px)`,
    }));

    return { shown, gliding, place, show, hide: hiding.start };
};
