import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Hola from "./Hola.vue";

// The app's own messages, so a reworded string never fails a spec
const t = (key: string, params: Record<string, unknown> = {}) => useNuxtApp().$i18n.t(key, params);

const props = {
    portrait: "/portrait.png",
    body: ["Soy Marina."],
    credentials: ["Doctorado"],
    articles: 10,
};

describe("hola", () => {
    it("is a section under the home page's h1, with a call to write", async () => {
        const wrapper = await mountSuspended(Hola, { props });

        expect([wrapper.find("h1").exists(), wrapper.find("h2").exists()]).toEqual([false, true]);
        expect(wrapper.find("a[href='#contacto']").exists()).toBe(true);
    });

    it("is Sobre mí's own h1 there, with no call to write", async () => {
        const wrapper = await mountSuspended(Hola, { props: { ...props, page: true } });

        expect(wrapper.find("h1").exists()).toBe(true);
        expect(wrapper.find("a[href='#contacto']").exists()).toBe(false);
    });

    it("counts the articles it is given in the books-and-articles line", async () => {
        const wrapper = await mountSuspended(Hola, { props });

        expect(wrapper.text()).toContain(t("site.book", { count: 10 }));
    });
});
