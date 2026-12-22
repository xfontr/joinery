import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const lenis = vi.hoisted(() => ({ created: vi.fn(), destroyed: vi.fn() }));

vi.mock("lenis", () => ({
    default: class {
        static get = () => undefined;
        constructor() {
            lenis.created();
        }
        on() {}
        raf() {}
        destroy() {
            lenis.destroyed();
        }
    },
}));

let matches = true;
let onChange: (() => void) | undefined;

const setMotion = (allowed: boolean) => {
    matches = allowed;
    onChange?.();
};

const start = async () => {
    const plugin = (await import("./smoothScroll.client")).default as unknown as (
        app: ReturnType<typeof useNuxtApp>,
    ) => void;

    plugin(useNuxtApp());
};

beforeEach(() => {
    matches = true;
    onChange = undefined;
    vi.clearAllMocks();
    vi.stubGlobal("matchMedia", (media: string) => ({
        media,
        get matches() {
            return matches;
        },
        addEventListener: (_: string, listener: () => void) => (onChange = listener),
        removeEventListener: () => {},
    }));
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("the smooth scroll plugin", () => {
    it("drops the smooth scroll once the visitor turns on reduced motion", async () => {
        await start();
        expect(lenis.created).toHaveBeenCalledOnce();

        setMotion(false);

        expect(lenis.destroyed).toHaveBeenCalledOnce();
    });

    it("starts it again once reduced motion is turned off", async () => {
        matches = false;
        await start();
        expect(lenis.created).not.toHaveBeenCalled();

        setMotion(true);

        expect(lenis.created).toHaveBeenCalledOnce();
    });
});
