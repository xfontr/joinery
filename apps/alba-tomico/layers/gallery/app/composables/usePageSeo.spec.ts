import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it, vi } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";

const PHOTO = {
    src: "https://ik.imagekit.io/alba/work/01-GABRIELA/portada.jpg",
    alt: "Gabriela on set",
    width: 1000,
    height: 1400,
    featured: true,
} satisfies Photo;

const meta = (property: string) =>
    document.head.querySelector(`meta[property="${property}"]`)?.getAttribute("content");

// A head tag outlives its test until the next render, so each test waits for its own description
const describePage = async (description: string, photo?: Photo) => {
    await withSetup(() => usePageSeo({ title: "Gabriela", description, photo }));
    await vi.waitFor(() => expect(meta("og:description")).toBe(description));
};

describe("usePageSeo", () => {
    it("cuts the page's share card from its photo at the size share cards render", async () => {
        await describePage("With a card", PHOTO);

        expect(meta("og:image")).toContain(PHOTO.src);
        expect(meta("og:image")).toMatch(/w-1200,h-630/);
        expect([meta("og:image:width"), meta("og:image:height")]).toEqual(["1200", "630"]);
        expect(meta("og:image:alt")).toBe(PHOTO.alt);
    });

    it("leaves out the card's alt when ImageKit holds none, rather than an empty one", async () => {
        await describePage("With no alt", { ...PHOTO, alt: "" });

        expect(meta("og:image:alt")).toBeUndefined();
    });

    it("claims no share card for a page with no photo", async () => {
        await describePage("With no photo");

        expect(meta("og:image")).toBeUndefined();
    });
});
