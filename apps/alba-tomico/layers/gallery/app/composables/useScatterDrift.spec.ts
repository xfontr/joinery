import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, describe, expect, it } from "vitest";

interface HappyDOM {
    settings: { device: { prefersReducedMotion: string } };
}

const device = () => (window as unknown as { happyDOM: HappyDOM }).happyDOM.settings.device;

// Square boxes by side, in px
const SIDES = [100, 400, 200];

const scatter = () => {
    const root = document.createElement("section");

    for (const side of SIDES) {
        const box = document.createElement("div");
        box.dataset.scatterBox = "";
        Object.defineProperties(box, {
            offsetWidth: { value: side },
            offsetHeight: { value: side },
        });
        root.append(box);
    }

    return root;
};

const drifts = (root: HTMLElement) =>
    [...root.children].map((box) => (box as HTMLElement).style.getPropertyValue("--drift"));

afterEach(() => {
    device().prefersReducedMotion = "no-preference";
});

describe("useScatterDrift", () => {
    it("drifts the biggest photo furthest, and the smallest the other way", async () => {
        const root = scatter();
        await withSetup(() => useScatterDrift(ref(root)));

        const [small, big, medium] = drifts(root).map((drift) => Number.parseFloat(drift));

        expect(Math.abs(big!)).toBeGreaterThan(Math.abs(medium!));
        expect(Math.abs(big!)).toBeGreaterThan(Math.abs(small!));
        expect(Math.sign(small!)).toBe(-Math.sign(big!));
    });

    it("leaves every photo where it lies for a reader who asked for reduced motion", async () => {
        device().prefersReducedMotion = "reduce";
        const root = scatter();
        await withSetup(() => useScatterDrift(ref(root)));

        expect(drifts(root)).toEqual(["", "", ""]);
    });
});
