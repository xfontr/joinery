import type { PostsCollectionItem } from "@nuxt/content";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Body from "./Body.vue";

const post = {
    id: "posts/posts/ayuda-contra-cancer.md",
    stem: "posts/ayuda-contra-cancer",
    extension: "md",
    meta: {},
    path: "/ayuda-contra-cancer",
    title: "Ayuda contra el cáncer",
    description: "Psicooncología.",
    seo: {},
    navigation: true,
    body: { type: "minimark", value: [["p", {}, "El cuerpo tiene que constituirse."]] },
    seoTitle: "La psicooncología",
    slug: "ayuda-contra-cancer",
    date: "2020-05-24T10:40:35",
    updated: "2020-05-24T10:40:56",
    image: "/media/2020/05/Imagen-3-2.jpeg",
    imageWidth: 480,
    imageHeight: 640,
} satisfies PostsCollectionItem;

describe("post body", () => {
    it("renders the post's own text under its title", async () => {
        const wrapper = await mountSuspended(Body, { props: { post } });

        expect(wrapper.text()).toContain("El cuerpo tiene que constituirse.");
    });

    it("reserves the cover's space at its own size, so it does not shift", async () => {
        const wrapper = await mountSuspended(Body, { props: { post } });

        const cover = wrapper.find("img");

        expect([cover.attributes("width"), cover.attributes("height")]).toEqual(["480", "640"]);
    });

    it("scales a cover wider than the column down to it, keeping its ratio", async () => {
        const wrapper = await mountSuspended(Body, {
            props: { post: { ...post, imageWidth: 1600, imageHeight: 1200 } },
        });

        const cover = wrapper.find("img");

        expect([cover.attributes("width"), cover.attributes("height")]).toEqual(["768", "576"]);
    });

    it("leaves out the cover on a post that has none, rather than a broken image", async () => {
        const wrapper = await mountSuspended(Body, {
            props: { post: { ...post, image: undefined } },
        });

        expect(wrapper.find("img").exists()).toBe(false);
    });

    it("gives the date a machine-readable form beside the Spanish one", async () => {
        const wrapper = await mountSuspended(Body, { props: { post } });

        const time = wrapper.find("time");

        expect([time.attributes("datetime"), time.text()]).toEqual([
            "2020-05-24T10:40:35",
            "24 de mayo de 2020",
        ]);
    });
});
