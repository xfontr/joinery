import { onKeyStroke, usePreferredReducedMotion } from "@vueuse/core";

/** The keyboard on a project's filmstrip: Escape leaves for `back`, the arrows step one frame. */
export const useFilmstripKeys = (back: string) => {
    const router = useRouter();
    const menuOpen = useMenuOpen();
    const motion = usePreferredReducedMotion();

    // The menu claims an Escape it closes by preventing its default
    const isOurs = (event: KeyboardEvent) =>
        !event.defaultPrevented &&
        !menuOpen.value &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey;

    onKeyStroke("Escape", (event) => {
        if (!isOurs(event)) return;
        router.push(back).catch((error: unknown) => showError(error as Error));
    });

    onKeyStroke(["ArrowLeft", "ArrowRight"], (event) => {
        if (!isOurs(event)) return;
        event.preventDefault();

        // The runway scrolls the track one pixel per pixel, so a frame's edge is the scroll it needs
        const edges = [...document.querySelectorAll("[data-frame]")].map(
            (frame) => frame.getBoundingClientRect().left,
        );
        const top = frameStep(edges, event.key === "ArrowRight" ? 1 : -1);

        if (top !== undefined) {
            scrollBy({ top, behavior: motion.value === "reduce" ? "instant" : "smooth" });
        }
    });
};
