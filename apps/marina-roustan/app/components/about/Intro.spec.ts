import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Intro from "./Intro.vue";

const props = {
    portrait: "/portrait.png",
    body: ["Soy Marina."],
    credentials: ["Doctorado"],
};

describe("intro", () => {
    it("is a section under the home page's h1, with a call to write", async () => {
        const wrapper = await mountSuspended(Intro, { props });

        expect([wrapper.find("h1").exists(), wrapper.find("h2").exists()]).toEqual([false, true]);
        expect(wrapper.find("a[href='/#contacto']").exists()).toBe(true);
    });

    it("is Sobre mí's own h1 there, with no call to write", async () => {
        const wrapper = await mountSuspended(Intro, { props: { ...props, page: true } });

        expect(wrapper.find("h1").exists()).toBe(true);
        expect(wrapper.find("a[href='/#contacto']").exists()).toBe(false);
    });

    it("points the home page's visitor at the full CV on Sobre mí", async () => {
        const wrapper = await mountSuspended(Intro, { props });

        expect(wrapper.find("a[href='/sobre-mi/']").exists()).toBe(true);
    });
});
