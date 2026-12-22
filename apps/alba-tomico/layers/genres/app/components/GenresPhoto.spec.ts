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

const mount = (photo: Photo, options: { placeholder?: boolean; decorative?: boolean } = {}) =>
    mountSuspended(GenresPhoto, { props: { photo, sizes: "xs:50vw tablet:25vw", ...options } });

describe("GenresPhoto", () => {
    it("asks ImageKit for a rendition cut to the photo's ratio below the file's own width", async () => {
        const image = (await mount(PHOTO)).find("img");
        const candidates = image.attributes("srcset")!.split(", ");

        expect(image.attributes("src")).toMatch(/\?tr=w-\d+,h-\d+/);

        for (const candidate of candidates) {
            const [, width, height] = /tr=w-(\d+),h-(\d+)/.exec(candidate)!;

            expect(Number(height) / Number(width)).toBeCloseTo(1.4, 2);
        }
    });

    it("serves the photo's own file wherever a rendition would upscale or re-encode it", async () => {
        const narrow = { ...PHOTO, width: 300, height: 420 };
        const candidates = (await mount(narrow)).find("img").attributes("srcset")!.split(", ");

        const served = candidates.map((candidate) => {
            const [url, width] = candidate.split(" ");

            return { url, atFullWidth: Number.parseInt(width!) >= narrow.width };
        });

        const full = served.filter(({ atFullWidth }) => atFullWidth).map(({ url }) => url);
        const resized = served.filter(({ atFullWidth }) => !atFullWidth).map(({ url }) => url);

        expect(full.length).toBeGreaterThan(0);
        expect(new Set(full)).toEqual(new Set([narrow.src]));
        expect(resized.every((url) => url?.includes("?tr=w-"))).toBe(true);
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

    it("leaves a decorative photo's alt empty, so its link is named by the title alone", async () => {
        const image = (
            await mount({ ...PHOTO, alt: "Gabriela on set" }, { decorative: true })
        ).find("img");

        expect(image.attributes("alt")).toBe("");
    });

    it("paints a blurred thumbnail of the photo behind it while it loads", async () => {
        const image = (await mount(PHOTO, { placeholder: true })).find("img");
        const thumbnail = /url\("(.+)"\)/.exec(image.attributes("style") ?? "")?.[1];

        expect(thumbnail).toContain(PHOTO.src);
        expect(thumbnail).toMatch(/[?,]bl-\d+/);
        expect(Number(/w-(\d+)/.exec(thumbnail!)?.[1])).toBeLessThan(100);
    });

    it("paints nothing behind a photo unless asked to", async () => {
        const image = (await mount(PHOTO)).find("img");

        expect(image.attributes("style") ?? "").not.toContain("background");
    });
});
