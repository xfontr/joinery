const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The runway scrolls the track one pixel per pixel, so a frame's left edge is the scroll it needs
const step = (direction: 1 | -1) => {
    const edges = [...document.querySelectorAll("[data-frame]")].map(
        (frame) => frame.getBoundingClientRect().left,
    );
    const target =
        direction === 1 ? edges.find((left) => left > 1) : edges.findLast((left) => left < -1);

    if (target !== undefined) scrollBy({ top: target, behavior: calm() ? "instant" : "smooth" });
};

/** The keyboard on a project's filmstrip: Escape leaves for `back`, the arrows step one frame. */
export const useStripExit = (back: string) => {
    const router = useRouter();
    // The open menu covers the strip and owns Escape until it closes
    const menuOpen = useMenuOpen();

    const onKeydown = (event: KeyboardEvent) => {
        if (menuOpen.value || event.metaKey || event.ctrlKey || event.altKey) return;

        if (event.key === "Escape") {
            router.push(back).catch((error: unknown) => showError(error as Error));
            return;
        }
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
    };

    onMounted(() => addEventListener("keydown", onKeydown));
    onBeforeUnmount(() => removeEventListener("keydown", onKeydown));
};
