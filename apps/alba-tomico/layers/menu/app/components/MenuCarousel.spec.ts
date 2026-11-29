import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import MenuCarousel from "./MenuCarousel.vue";

const PHOTOS = [
    { src: "/salt.jpg", alt: "Salt", width: 1000, height: 1400, featured: true },
] satisfies Photo[];

describe("MenuCarousel", () => {
    it("shows nothing while a rendition is still loading, so no photo appears half drawn", async () => {
        vi.spyOn(HTMLImageElement.prototype, "decode").mockReturnValue(new Promise(() => {}));

        const wrapper = await mountSuspended(MenuCarousel, { props: { photos: PHOTOS } });
        await flushPromises();

        expect(wrapper.find("img").exists()).toBe(false);
    });

    it("shows a photo once its rendition has decoded", async () => {
        vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue();

        const wrapper = await mountSuspended(MenuCarousel, { props: { photos: PHOTOS } });
        await flushPromises();

        expect(wrapper.find("img").attributes("alt")).toBe("Salt");
    });
});
