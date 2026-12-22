import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import { ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";
import GenresPhoto from "#layers/genres/app/components/GenresPhoto.vue";

const PHOTO = {
    src: "https://ik.imagekit.io/alba/home/portada.jpg",
    alt: "",
    width: 1200,
    height: 800,
    featured: true,
} satisfies Photo;

const SIZES = "xs:100vw tablet:100vw desktop:100vw";

describe("useLoadedPhotos", () => {
    // A mismatch made every backdrop download twice, the second as an upscaled ImageKit rendition
    it("preloads the very renditions GenresPhoto shows, so the shown photo comes from cache", async () => {
        const preloaded: string[] = [];
        vi.spyOn(HTMLImageElement.prototype, "decode").mockImplementation(function (
            this: HTMLImageElement,
        ) {
            preloaded.push(this.srcset);

            return Promise.resolve();
        });

        await withSetup(() => useLoadedPhotos([PHOTO], SIZES));
        await flushPromises();

        const shown = (await mountSuspended(GenresPhoto, { props: { photo: PHOTO, sizes: SIZES } }))
            .find("img")
            .attributes("srcset");

        expect(preloaded).toEqual([shown]);
    });

    it("counts a photo as loaded only once its rendition has decoded", async () => {
        vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue();

        const { value: loaded } = await withSetup(() => useLoadedPhotos([PHOTO], SIZES));
        await flushPromises();

        expect(loaded.value.has(PHOTO.src)).toBe(true);
    });

    it("decodes a loaded photo once, however often the list is rebuilt around it", async () => {
        const decode = vi.spyOn(HTMLImageElement.prototype, "decode").mockResolvedValue();
        const photos = ref<Photo[]>([PHOTO]);

        await withSetup(() => useLoadedPhotos(photos, SIZES));
        await flushPromises();
        photos.value = [{ ...PHOTO }];
        await flushPromises();

        expect(decode).toHaveBeenCalledOnce();
    });
});
