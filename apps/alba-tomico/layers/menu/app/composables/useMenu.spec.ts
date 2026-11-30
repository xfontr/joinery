import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

// A browser's view transitions, reduced to running the update and keeping the types it was given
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
