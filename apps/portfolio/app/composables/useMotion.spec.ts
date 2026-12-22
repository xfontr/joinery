import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, ref } from "vue";

let matches = true;
const listeners = new Set<() => void>();

const query = (media: string) => ({
    media,
    get matches() {
        return matches;
    },
    addListener: (listener: () => void) => listeners.add(listener),
    removeListener: (listener: () => void) => listeners.delete(listener),
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
});

const turnOnReducedMotion = () => {
    matches = false;
    for (const listener of [...listeners]) listener();
};

const mountWith = (setup: () => void | (() => void)) =>
    mountSuspended(
        defineComponent({
            setup: () => {
                const scope = ref<HTMLElement | null>(null);
                useMotion(scope, "scroll", setup);

                return () => h("div", { ref: scope });
            },
        }),
    );

beforeEach(() => {
    matches = true;
    listeners.clear();
    vi.stubGlobal("matchMedia", query);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useMotion", () => {
    it("reverts what its setup made when the component unmounts", async () => {
        const cleanup = vi.fn();
        const wrapper = await mountWith(() => cleanup);

        wrapper.unmount();

        expect(cleanup).toHaveBeenCalledOnce();
    });

    it("reverts what its setup made once the visitor turns on reduced motion", async () => {
        const cleanup = vi.fn();
        await mountWith(() => cleanup);

        turnOnReducedMotion();

        expect(cleanup).toHaveBeenCalledOnce();
    });

    it("runs nothing under reduced motion", async () => {
        matches = false;
        const setup = vi.fn();

        await mountWith(setup);

        expect(setup).not.toHaveBeenCalled();
    });
});
