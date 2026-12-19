import { describe, expect, it } from "vitest";
import { fakeAlbum, fakeGallery, fakePhoto } from "@joinery/content/testing";
import { projectCover } from "#layers/genres/shared/utils/scatterItems";
import { toGenre } from "./genre";

describe("toGenre", () => {
    it("keeps each project's cover wherever it sits in the folder, so the grid finds it", () => {
        const cover = fakePhoto({ featured: true, url: "https://ik.imagekit.io/alba/cover.jpg" });
        const album = fakeAlbum({ title: "VOGUE ITALIA", photos: [fakePhoto(), cover] });

        const [project] = toGenre("work", fakeGallery({ albums: [album] })).projects;

        expect(project).toMatchObject({ slug: "vogue-italia", title: "VOGUE ITALIA" });
        expect(projectCover(project!)?.src).toBe(cover.url);
    });

    it("names the genre it was asked for, not the folder's slug", () => {
        expect(toGenre("still-life", fakeGallery({ slug: "Still-Life" })).name).toBe("still-life");
    });
});
