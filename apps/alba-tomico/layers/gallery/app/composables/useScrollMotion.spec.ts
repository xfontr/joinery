import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, describe, expect, it, vi } from "vitest";

interface HappyDOM {
    settings: { device: { prefersReducedMotion: string } };
}

const device = () => (window as unknown as { happyDOM: HappyDOM }).happyDOM.settings.device;

const motion = (preference: "reduce" | "no-preference") => {
    device().prefersReducedMotion = preference;
};

afterEach(() => motion("no-preference"));

const run = async (screen?: string) => {
    const cleanup = vi.fn();
    const setup = vi.fn<(calm: boolean) => () => void>(() => cleanup);
    const { wrapper } = await withSetup(() =>
        useScrollMotion(ref(document.createElement("div")), setup, screen),
    );

    return { setup, cleanup, unmount: () => wrapper.unmount() };
};

describe("useScrollMotion", () => {
    it("runs the motion lively for a reader who asked for nothing", async () => {
        const { setup } = await run();

        expect(setup.mock.calls).toEqual([[false]]);
    });

    it("runs the motion calm for a reader who asked for reduced motion", async () => {
        motion("reduce");

        const { setup } = await run();

        expect(setup.mock.calls).toEqual([[true]]);
    });

    it("runs no motion on a screen the motion isn't for", async () => {
        const { setup } = await run("(min-width: 100000px)");

        expect(setup).not.toHaveBeenCalled();
    });

    it("undoes the motion when the page leaves, so it never runs on the next one", async () => {
        const { cleanup, unmount } = await run();

        unmount();

        expect(cleanup).toHaveBeenCalledOnce();
    });
});
