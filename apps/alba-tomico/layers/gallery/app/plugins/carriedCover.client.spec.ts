import { afterEach, describe, expect, it, vi } from "vitest";

const leaveAt = async (path: string, scroll: number) => {
    vi.stubGlobal("scrollY", scroll);
    await useRouter().push(path);
};

afterEach(() => {
    useCarriedCover().value = null;
    vi.unstubAllGlobals();
});

describe("carriedCover", () => {
    it("hands a project back to its cover, at the scroll its genre was left", async () => {
        await leaveAt("/editorial", 0);
        await leaveAt("/editorial/salt", 600);
        await leaveAt("/editorial", 0);
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

        await useNuxtApp().callHook("page:finish");

        expect(useCarriedCover().value).toBe("/editorial/salt");
        expect(scrollTo).toHaveBeenCalledWith({ top: 600, behavior: "instant" });
    });

    it("carries nothing, and restores no scroll, into a genre the project isn't in", async () => {
        await leaveAt("/travel", 0);
        await leaveAt("/editorial/salt", 450);
        await leaveAt("/travel", 0);
        const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

        await useNuxtApp().callHook("page:finish");

        expect(useCarriedCover().value).toBeNull();
        expect(scrollTo).not.toHaveBeenCalledWith(expect.objectContaining({ top: 450 }));
    });

    it("lets the cover go once the page change finishes, so the next one carries nothing", async () => {
        useCarriedCover().value = "/editorial/salt";

        const done = Promise.resolve();

        await useNuxtApp().callHook("page:view-transition:start", {
            finished: done,
            ready: done,
            updateCallbackDone: done,
            skipTransition: () => {},
        } as ViewTransition);
        await vi.waitFor(() => expect(useCarriedCover().value).toBeNull());
    });
});
