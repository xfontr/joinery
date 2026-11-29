import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import type { ScatterItem } from "#layers/genres/shared/types/Scatter";
import { nextTick } from "vue";
import GalleryScatter from "./GalleryScatter.vue";

const photo = (src: string) =>
    ({ src, alt: src, width: 1000, height: 1400, featured: true }) satisfies Photo;

const ITEMS = [
    { photo: photo("/salt.jpg"), to: "/editorial/salt", title: "Salt" },
    { photo: photo("/siesta.jpg"), to: "/editorial/siesta", title: "Siesta" },
] satisfies ScatterItem[];

const STYLES = { container: {}, boxes: [{}, {}] };

const observer = { callback: undefined as IntersectionObserverCallback | undefined };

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

describe("photo scatter", () => {
    it("lifts only the cards that have come into view", async () => {
        const wrapper = await mountSuspended(GalleryScatter, {
            props: { items: ITEMS, styles: STYLES },
        });
        const [salt, siesta] = wrapper.findAll("[data-order]");

        observer.callback!(
            [
                { target: salt!.element, intersectionRatio: 0 },
                { target: siesta!.element, intersectionRatio: 0.4 },
            ] as unknown as IntersectionObserverEntry[],
            {} as IntersectionObserver,
        );
        await nextTick();

        // The lift is a utility class and nothing else carries it
        expect(salt!.classes()).not.toContain("-translate-y-25");
        expect(siesta!.classes()).toContain("-translate-y-25");
        wrapper.unmount();
    });
});
