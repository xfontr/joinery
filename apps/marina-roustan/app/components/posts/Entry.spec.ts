import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Entry from "./Entry.vue";

// The app's own messages, so a reworded string never fails a spec
const t = (key: string, params: Record<string, unknown> = {}) => useNuxtApp().$i18n.t(key, params);

const post = {
    path: "/estetica-corporal/",
    title: "Estética corporal",
    date: "2022-03-01T10:00:00",
    description: "",
    lang: "es" as const,
};

describe("post entry", () => {
    it("flags a post in English and marks its language for screen readers", async () => {
        const wrapper = await mountSuspended(Entry, { props: { post: { ...post, lang: "en" } } });

        expect(wrapper.text()).toContain(t("posts.language.en"));
        expect(wrapper.find("[lang='en']").exists()).toBe(true);
    });

    it("flags nothing on a post in the page's own language", async () => {
        const wrapper = await mountSuspended(Entry, { props: { post } });

        expect(wrapper.text()).not.toContain(t("posts.language.es"));
    });

    it("flags a Spanish post on the French site, marked as Spanish", async () => {
        const wrapper = await mountSuspended(Entry, { props: { post }, route: "/fr/" });

        expect([wrapper.text(), wrapper.find("a").attributes("lang")]).toEqual([
            expect.stringContaining(t("posts.language.es")),
            "es",
        ]);
    });

    it("dates the post as Spanish readers write it", async () => {
        const wrapper = await mountSuspended(Entry, { props: { post } });

        expect(wrapper.find("time").text()).toBe("1 de marzo de 2022");
    });
});
