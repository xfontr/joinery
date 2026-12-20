import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Picture } from "#layers/catalog/shared/types/Picture";
import CatalogPicture from "./CatalogPicture.vue";

const PORTRAIT = {
    src: "https://www.testimoniosparalahistoria.com/wp-content/uploads/2016/05/Sr.-DAURA-I-JORBA-ANTONI-a-publicar.jpg",
    alt: "Antoni Daura i Jorba",
    width: 2040,
    height: 3072,
} satisfies Picture;

const mount = (options: { decorative?: boolean; priority?: boolean; eager?: boolean } = {}) =>
    mountSuspended(CatalogPicture, { props: { picture: PORTRAIT, sizes: "160px", ...options } });

describe("CatalogPicture", () => {
    it("serves one rendition at twice the frame's width instead of WordPress's original", async () => {
        const image = (await mount()).find("img");
        const srcset = image.attributes("srcset")!;

        const [rendition, width] = srcset.split(" ");

        expect(width).toBe("320w");
        expect(rendition).toMatch(/^\/_ipx\/\S*s_320x\d+\/\S*Sr\.-DAURA-I-JORBA/);
        expect(image.attributes("src")).toBe(rendition);
    });

    it("sets the width and height, so the page reserves the picture's box before it loads", async () => {
        const image = (await mount()).find("img");

        expect(image.attributes()).toMatchObject({ width: "2040", height: "3072" });
    });

    it("loads lazily unless it is the page's lead picture", async () => {
        const lazy = (await mount()).find("img");
        const lead = (await mount({ priority: true })).find("img");

        expect(lazy.attributes()).toMatchObject({ loading: "lazy" });
        expect(lazy.attributes("fetchpriority")).toBeUndefined();
        expect(lead.attributes("loading")).toBeUndefined();
        expect(lead.attributes()).toMatchObject({ fetchpriority: "high" });
    });

    it("loads an eager picture at once, leaving the head start to the lead picture", async () => {
        const image = (await mount({ eager: true })).find("img");

        expect([image.attributes("loading"), image.attributes("fetchpriority")]).toEqual([
            undefined,
            undefined,
        ]);
    });

    it("keeps the alt, or leaves it empty for a picture its caption already names", async () => {
        expect((await mount()).find("img").attributes("alt")).toBe(PORTRAIT.alt);
        expect((await mount({ decorative: true })).find("img").attributes("alt")).toBe("");
    });
});
