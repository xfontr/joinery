import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

// Stands in for the viewport: `enter` scrolls every observed element into view
class FakeObserver {
    static last: FakeObserver | undefined;
    observed: Element[] = [];

    constructor(private readonly callback: IntersectionObserverCallback) {
        FakeObserver.last = this;
    }

    observe(element: Element) {
        this.observed.push(element);
    }

    unobserve(element: Element) {
        this.observed = this.observed.filter((item) => item !== element);
    }

    disconnect() {
        this.observed = [];
    }

    enter() {
        const entries = this.observed.map((target) => ({ target, isIntersecting: true }));
        this.callback(entries as IntersectionObserverEntry[], this as never);
    }
}

const Subject = defineComponent({
    setup: () => {
        const root = ref<HTMLElement | null>(null);
        useReveal(root);

        return () => h("ul", { ref: root }, [h("li", { "data-reveal": "0" }, "Ansiedad")]);
    },
});

const motion = (reduced: boolean) =>
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: reduced, media: query }));

describe("useReveal", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        FakeObserver.last = undefined;
    });

    it("hides an item until it scrolls into view, then fades it in", async () => {
        motion(false);
        vi.stubGlobal("IntersectionObserver", FakeObserver);
        const wrapper = await mountSuspended(Subject);
        const item = wrapper.find("li").element as HTMLElement;

        expect(item.style.opacity).toBe("0");

        FakeObserver.last?.enter();

        expect([item.style.opacity, item.getAnimations().length]).toEqual(["", 1]);
    });

    it("leaves every item visible and still for a reader who asked for reduced motion", async () => {
        motion(true);
        vi.stubGlobal("IntersectionObserver", FakeObserver);
        const wrapper = await mountSuspended(Subject);
        const item = wrapper.find("li").element as HTMLElement;

        expect([item.style.opacity, FakeObserver.last]).toEqual(["", undefined]);
    });
});
