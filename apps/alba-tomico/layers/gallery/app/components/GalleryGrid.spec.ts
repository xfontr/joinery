import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import type { ScatterItem } from "#layers/genres/shared/types/Scatter";
import GalleryGrid from "./GalleryGrid.vue";

const photo = (src: string) =>
    ({ src, alt: "", width: 1000, height: 1400, featured: true }) satisfies Photo;

const ITEMS = [
    { photo: photo("/salt.jpg"), to: "/work/salt", title: "Salt" },
    { photo: photo("/tide.jpg"), to: "/work/tide", title: "Tide" },
] satisfies ScatterItem[];

const mount = () => mountSuspended(GalleryGrid, { props: { items: ITEMS, zoomable: false } });

afterEach(() => {
    useCarriedCover().value = null;
});

describe("GalleryGrid", () => {
    it("links each project's cover to the project, titled", async () => {
        const links = (await mount()).findAll("a");

        expect(links.map((link) => [link.attributes("href"), link.text()])).toEqual([
            ["/work/salt", "Salt"],
            ["/work/tide", "Tide"],
        ]);
    });

    it("carries only the cover of the project the reader came back from", async () => {
        useCarriedCover().value = "/work/tide";

        const names = (await mount())
            .findAll("a img")
            .map((image) =>
                (image.element as HTMLElement).style.getPropertyValue("view-transition-name"),
            );

        expect(names).toEqual(["", "cover"]);
    });

    it("marks the cover clicked as the one the project page carries", async () => {
        await (await mount()).find('a[href="/work/salt"]').trigger("click");

        expect(useCarriedCover().value).toBe("/work/salt");
    });
});
