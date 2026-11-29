import { describe, expect, it, vi } from "vitest";
import { fakeAlbum, fakeAsset, fakeAuthor, fakeEntry, fakePhoto, fakeTerm } from "./factories";

const freshFactories = async () => {
    vi.resetModules();

    return import("./factories");
};

describe("the domain factories", () => {
    it("build the same values on every run", async () => {
        const first = (await freshFactories()).fakeEntry();
        const second = (await freshFactories()).fakeEntry();

        expect(second).toEqual(first);
    });

    it("let every override win over what they generate", () => {
        const term = fakeTerm({ resource: "tags", slug: "dogmatica" });

        expect(fakeEntry({ title: "Fijado", terms: [term], authors: [] })).toMatchObject({
            title: "Fijado",
            terms: [term],
            authors: [],
        });
    });

    it("slug invented Spanish names the way WordPress would, with no accents or spaces", () => {
        for (const slug of [fakeAuthor().slug, fakeTerm().slug, fakeEntry().slug]) {
            expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
        }
    });

    it("never point an asset at a real host", () => {
        expect(fakeAsset().url).toMatch(/^data:image\//);
    });

    it("slug an album from whichever title won, as the ImageKit provider derives it", () => {
        expect(fakeAlbum({ title: "JAVIER GUIJARRO" }).slug).toBe("javier-guijarro");
    });

    it("never point a photo at a real host", () => {
        expect(fakePhoto().url).toMatch(/^data:image\//);
    });
});
