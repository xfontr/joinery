import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const transitions: string[][] = [];

beforeEach(() => {
    useMenuOpen().value = false;
    transitions.length = 0;
    document.startViewTransition = ((options: StartViewTransitionOptions) => {
        transitions.push([...(options.types ?? [])]);
        void options.update?.();
        return {} as ViewTransition;
    }) as typeof document.startViewTransition;
});

afterEach(() => {
    // happy-dom has no view transitions of its own, so the fake goes rather than being restored
    Reflect.deleteProperty(document, "startViewTransition");
});

describe("useMenu", () => {
    it("pans the menu in from the side of the strip it sits on, as seen from the page", async () => {
        const { value: fromLanding } = await withSetup(() => useMenu(), { route: "/" });
        fromLanding.value = true;
        fromLanding.value = false;

        const { value: fromGenre } = await withSetup(() => useMenu(), { route: "/editorial" });
        fromGenre.value = true;

        expect(transitions).toEqual([["forward"], ["back"], ["back"]]);
    });

    it("opens the menu without a pan for a reader who asked for reduced motion", async () => {
        vi.spyOn(window, "matchMedia").mockImplementation(
            (query) =>
                ({
                    matches: query === "(prefers-reduced-motion: reduce)",
                    media: query,
                    addEventListener: () => {},
                    removeEventListener: () => {},
                }) as unknown as MediaQueryList,
        );
        const { value: menu } = await withSetup(() => useMenu(), { route: "/" });
        await nextTick();

        menu.value = true;

        expect(useMenuOpen().value).toBe(true);
        expect(transitions).toEqual([]);
    });

    it("opens and closes the menu through the transition", async () => {
        const { value: menu } = await withSetup(() => useMenu(), { route: "/" });

        menu.value = true;
        await nextTick();
        expect(useMenuOpen().value).toBe(true);

        menu.value = false;
        await nextTick();
        expect(useMenuOpen().value).toBe(false);
    });
});
