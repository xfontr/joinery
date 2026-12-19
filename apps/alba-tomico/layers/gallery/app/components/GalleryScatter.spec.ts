import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import type { Photo } from "#layers/genres/shared/types/Photo";
import type { ScatterItem } from "#layers/genres/shared/types/Scatter";
import GalleryScatter from "./GalleryScatter.vue";

const photo = (src: string) =>
    ({ src, alt: "", width: 1000, height: 1400, featured: true }) satisfies Photo;

const ITEMS = [
    { photo: photo("/salt.jpg"), to: "/editorial/salt", title: "Salt" },
    { photo: photo("/tide.jpg"), to: "/editorial/tide", title: "Tide" },
    { photo: photo("/loose.jpg") },
] satisfies ScatterItem[];

const mount = () =>
    mountSuspended(GalleryScatter, {
        props: { items: ITEMS, styles: { container: {}, boxes: ITEMS.map(() => ({})) } },
    });

describe("GalleryScatter", () => {
    it("links each project's cover to the project, and leaves a loose photo unlinked", async () => {
        const links = (await mount()).findAll("a");

        expect(links.map((link) => [link.attributes("href"), link.text()])).toEqual([
            ["/editorial/salt", "Salt"],
            ["/editorial/tide", "Tide"],
        ]);
    });
});
