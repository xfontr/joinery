import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import GenresPhoto from "./GenresPhoto.vue";

const PHOTO = {
    src: "https://ik.imagekit.io/alba/work/01-GABRIELA/portada.jpg",
    alt: "",
    width: 1000,
    height: 1400,
    featured: true,
} satisfies Photo;

const mount = (photo: Photo) =>
    mountSuspended(GenresPhoto, { props: { photo, sizes: "xs:50vw tablet:25vw" } });

describe("GenresPhoto", () => {
    it("asks ImageKit for a rendition cut to the photo's ratio, never the original file", async () => {
        const image = (await mount(PHOTO)).find("img");
        const candidates = image.attributes("srcset")!.split(", ");

        expect(image.attributes("src")).toMatch(/\?tr=w-\d+,h-\d+$/);
        for (const candidate of candidates) {
            const [, width, height] = /tr=w-(\d+),h-(\d+)/.exec(candidate)!;

            expect(Number(height) / Number(width)).toBeCloseTo(1.4, 2);
        }
    });

    it("sets the width and height, so the page reserves the photo's box before it loads", async () => {
        const image = (await mount(PHOTO)).find("img");

        expect(image.attributes()).toMatchObject({ width: "1000", height: "1400" });
    });

    it("falls back to the default alt when ImageKit holds none", async () => {
        const image = (await mount(PHOTO)).find("img");

        expect(image.attributes("alt")).toBeTruthy();
    });

    it("keeps an alt ImageKit holds", async () => {
        const image = (await mount({ ...PHOTO, alt: "Gabriela on set" })).find("img");

        expect(image.attributes("alt")).toBe("Gabriela on set");
    });
});
