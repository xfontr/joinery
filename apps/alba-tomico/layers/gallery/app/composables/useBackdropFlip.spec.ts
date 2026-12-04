import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";

interface HappyDOM {
    settings: { device: { prefersReducedMotion: string } };
}

const device = () => (window as unknown as { happyDOM: HappyDOM }).happyDOM.settings.device;

afterEach(() => {
    device().prefersReducedMotion = "no-preference";
});

const photo = (src: string): Photo => ({
    src,
    alt: "",
    width: 1000,
    height: 1400,
    featured: false,
});

const PHOTOS = [photo("/a.jpg"), photo("/b.jpg"), photo("/c.jpg")];

const move = (movementX: number, timeStamp: number) =>
    ({ movementX, movementY: 0, timeStamp }) as PointerEvent;

const run = async (loaded = ["/a.jpg", "/b.jpg", "/c.jpg"]) => {
    const { value } = await withSetup(() => useBackdropFlip(ref(PHOTOS), ref(new Set(loaded))));

    return value;
};

describe("useBackdropFlip", () => {
    it("starts on the first photo and holds it until the pointer has travelled far enough", async () => {
        const { photo: shown, flip } = await run();

        flip(move(59, 1000));

        expect(shown.value?.src).toBe("/a.jpg");
    });

    it("flips to the next photo once the pointer has travelled 60 px", async () => {
        const { photo: shown, flip } = await run();

        flip(move(30, 1000));
        flip(move(30, 1010));

        expect(shown.value?.src).toBe("/b.jpg");
    });

    it("keeps a photo up at least 100 ms however fast the pointer moves", async () => {
        const { photo: shown, flip } = await run();

        flip(move(60, 1000));
        flip(move(60, 1050));

        expect(shown.value?.src).toBe("/b.jpg");

        flip(move(60, 1100));

        expect(shown.value?.src).toBe("/c.jpg");
    });

    it("skips a photo whose rendition has not decoded yet", async () => {
        const { photo: shown, flip } = await run(["/a.jpg", "/c.jpg"]);

        flip(move(60, 1000));

        expect(shown.value?.src).toBe("/c.jpg");
    });

    it("never flips for a reader who asked for reduced motion", async () => {
        device().prefersReducedMotion = "reduce";
        const { photo: shown, flip } = await run();

        flip(move(600, 1000));

        expect(shown.value?.src).toBe("/a.jpg");
    });
});
