import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it, onTestFinished, vi } from "vitest";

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
});
