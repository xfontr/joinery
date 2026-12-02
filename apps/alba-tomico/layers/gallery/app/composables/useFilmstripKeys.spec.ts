import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it, onTestFinished, vi } from "vitest";

interface HappyDOM {
    settings: { device: { prefersReducedMotion: string } };
}

const device = () => (window as unknown as { happyDOM: HappyDOM }).happyDOM.settings.device;

// Mounting at a route navigates, and every navigation closes the menu, so `menuOpen` is set after
const pressEscape = async ({ menuOpen = false } = {}) => {
    const push = vi.spyOn(useRouter(), "push").mockResolvedValue(undefined);
    const { wrapper } = await withSetup(() => useFilmstripKeys("/editorial"), {
        route: "/editorial/salt",
    });
    onTestFinished(() => wrapper.unmount());
    useMenuOpen().value = menuOpen;

    document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
    );

    return push;
};

// Frames' left edges relative to the screen's, the second one resting in place
const EDGES = [-1800, 0, 900, 2100];

const pressArrow = async (key: "ArrowLeft" | "ArrowRight", { menuOpen = false } = {}) => {
    const strip = document.createElement("div");
    for (const left of EDGES) {
        const frame = document.createElement("div");
        frame.dataset.frame = "";
        frame.getBoundingClientRect = () => ({ left }) as DOMRect;
        strip.append(frame);
    }
    document.body.append(strip);
    onTestFinished(() => strip.remove());

    const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => {});
    const { wrapper } = await withSetup(() => useFilmstripKeys("/editorial"), {
        route: "/editorial/salt",
    });
    onTestFinished(() => wrapper.unmount());
    useMenuOpen().value = menuOpen;

    document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

    return scrollBy;
};

describe("useFilmstripKeys", () => {
    it("leaves the project for its genre on Escape", async () => {
        expect(await pressEscape()).toHaveBeenCalledWith("/editorial");
    });

    it("stays on the project while the menu covers it", async () => {
        expect(await pressEscape({ menuOpen: true })).not.toHaveBeenCalled();
    });

    // The menu closes synchronously under reduced motion, so its own Escape would reach here closed
    it("stays on the project when the Escape only closed the menu", async () => {
        const claim = (event: Event) => event.preventDefault();
        document.addEventListener("keydown", claim);
        onTestFinished(() => document.removeEventListener("keydown", claim));

        expect(await pressEscape()).not.toHaveBeenCalled();
    });

    it("scrolls the next frame to the screen's edge on the right arrow", async () => {
        expect(await pressArrow("ArrowRight")).toHaveBeenCalledWith({
            top: 900,
            behavior: "smooth",
        });
    });

    it("scrolls back to the previous frame on the left arrow", async () => {
        expect(await pressArrow("ArrowLeft")).toHaveBeenCalledWith({
            top: -1800,
            behavior: "smooth",
        });
    });

    it("jumps rather than glides for a reader who asked for reduced motion", async () => {
        device().prefersReducedMotion = "reduce";
        onTestFinished(() => {
            device().prefersReducedMotion = "no-preference";
        });

        expect(await pressArrow("ArrowRight")).toHaveBeenCalledWith({
            top: 900,
            behavior: "instant",
        });
    });

    it("leaves the strip still while the menu covers it", async () => {
        expect(await pressArrow("ArrowRight", { menuOpen: true })).not.toHaveBeenCalled();
    });
});
