import { describe, expect, it, vi } from "vitest";
import { fakeGallery, fakePhoto } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { Photo } from "#layers/genres/shared/types/Photo";
import { isBackdrop } from "#layers/genres/shared/utils/scatterItems";

const route = vi.hoisted(() => ({ backdrop: "" }));

const CONTACT = fakePhoto({ url: "https://ik.imagekit.io/alba/contact/01.jpg" });

const read = vi.fn(() => Promise.resolve(fakeGallery({ photos: [CONTACT] })));

stubNitro();
vi.stubGlobal("getRouterParam", () => route.backdrop);
vi.stubGlobal("useContent", () => ({ getGallery: read }));
vi.stubGlobal("isBackdrop", isBackdrop);

const handler = (await import("./[backdrop].get")).default as unknown as (
    event: unknown,
) => Promise<Photo[]>;

const get = (backdrop: string): Promise<Photo[]> => {
    route.backdrop = backdrop;

    return handler({});
};

describe("GET /api/backdrops/:backdrop", () => {
    it("answers a genre's name with a 404 rather than serving its folder as a backdrop", async () => {
        await expect(get("work")).rejects.toMatchObject({ statusCode: 404 });
        expect(read).not.toHaveBeenCalled();
    });

    it("sends the folder's photos as the app's photos", async () => {
        expect((await get("contact")).map(({ src }) => src)).toEqual([CONTACT.url]);
    });
});
