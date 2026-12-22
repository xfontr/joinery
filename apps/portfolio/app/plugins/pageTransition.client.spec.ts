import { afterEach, describe, expect, it, vi } from "vitest";

const start = async () => {
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    const done = Promise.resolve();
    await useNuxtApp().callHook("page:view-transition:start", {
        finished,
        ready: done,
        updateCallbackDone: done,
    } as ViewTransition);

    return { finished, finish };
};

afterEach(() => {
    delete document.documentElement.dataset.pageTransition;
});

describe("the page transition plugin", () => {
    it("marks the document for the rise only while a view transition runs", async () => {
        const transition = await start();

        expect(document.documentElement.dataset.pageTransition).toBe("rise");

        transition.finish();
        await transition.finished;
        await Promise.resolve();

        expect(document.documentElement.dataset.pageTransition).toBeUndefined();
    });

    it("skips a transition still running when the page is hidden, so the cache never freezes one", async () => {
        const skipTransition = vi.fn();
        const finished = new Promise<void>(() => {});
        const done = Promise.resolve();

        await useNuxtApp().callHook("page:view-transition:start", {
            finished,
            ready: done,
            updateCallbackDone: done,
            skipTransition,
        } as unknown as ViewTransition);
        window.dispatchEvent(new Event("pagehide"));

        expect(skipTransition).toHaveBeenCalledOnce();
    });
});
