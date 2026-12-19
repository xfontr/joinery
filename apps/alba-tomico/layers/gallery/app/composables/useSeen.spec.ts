import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const observer = { callback: undefined as IntersectionObserverCallback | undefined };

const grid = () => {
    const root = document.createElement("section");
    root.innerHTML = [0, 1, 2].map((order) => `<div data-order="${order}"></div>`).join("");

    return root;
};

const arrive = (root: HTMLElement, ratios: Record<number, number>) =>
    observer.callback!(
        Object.entries(ratios).map(([order, intersectionRatio]) => ({
            target: root.querySelector(`[data-order="${order}"]`),
            intersectionRatio,
        })) as unknown as IntersectionObserverEntry[],
        {} as IntersectionObserver,
    );

beforeEach(() => {
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: IntersectionObserverCallback) {
                observer.callback = callback;
            }

            observe() {}

            disconnect() {}
        },
    );
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useSeen", () => {
    it("staggers what arrives together and never re-staggers what was already seen", async () => {
        const root = grid();
        const { value: seen } = await withSetup(() => useSeen(ref(root)));

        arrive(root, { 0: 0.5, 1: 0, 2: 0.5 });
        arrive(root, { 0: 0.5, 1: 0.5 });

        expect([...seen.value]).toEqual([
            [0, 0],
            [2, 1],
            [1, 0],
        ]);
    });
});
