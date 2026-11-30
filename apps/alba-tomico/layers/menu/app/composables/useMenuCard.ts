import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";

// Long enough to cross the gap between two items without the card blinking out
const HIDE_DELAY_MS = 120;

/**
 * The full menu's hover card. It rests where the old site placed each item's carousel, read from
 * the item's `[data-anchor]`, and glides from one item's place to the next.
 */
export const useMenuCard = () => {
    const shown = ref<keyof MenuPhotos>();
    const corner = ref({ x: 0, y: 0 });
    const gliding = ref(false);
    let hiding: ReturnType<typeof setTimeout> | undefined;

    const show = (item: keyof MenuPhotos, event: Event) => {
        clearTimeout(hiding);
        const anchor = (event.currentTarget as HTMLElement).querySelector("[data-anchor]");

        if (!anchor) return;

        const { right, bottom } = anchor.getBoundingClientRect();

        gliding.value = shown.value !== undefined;
        corner.value = { x: right, y: bottom };
        shown.value = item;
    };

    const hide = () => {
        clearTimeout(hiding);
        hiding = setTimeout(() => {
            shown.value = undefined;
            gliding.value = false;
        }, HIDE_DELAY_MS);
    };

    const place = computed(() => ({
        transform: `translate(${corner.value.x}px, ${corner.value.y}px)`,
    }));

    onBeforeUnmount(() => clearTimeout(hiding));

    return { shown, gliding, place, show, hide };
};
