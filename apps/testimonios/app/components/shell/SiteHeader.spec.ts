import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { DOMWrapper } from "@vue/test-utils";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import SiteHeader from "./SiteHeader.vue";

// Every section has a page now, so one is taken away to stand for a section not built yet
const UNBUILT = "reconocimientos";

const hrefsIn = (element: Pick<DOMWrapper<Element>, "findAll">) =>
    element.findAll("a").map((link) => link.attributes("href"));

beforeAll(() => {
    useRouter().removeRoute(UNBUILT);
});

afterAll(() => {
    useRouter().addRoute({ name: UNBUILT, path: `/${UNBUILT}/`, component: {} });
});

describe("site header", () => {
    it("takes the brand home instead of to an empty anchor", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        expect(hrefsIn(wrapper)[0]).toBe("/");
    });

    it("links every section that has a page, and none that would answer 404", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        expect(hrefsIn(wrapper.find("nav"))).toEqual([
            "/",
            "/nuestros-protagonistas/",
            "/libros/",
            "/prologos/",
            "/contacto/",
        ]);
    });

    it("opens each profile in a new tab and says so, since the icon is all a sighted reader gets", async () => {
        const wrapper = await mountSuspended(SiteHeader);

        const profiles = wrapper.findAll("a[target='_blank']");

        expect(profiles.length).toBeGreaterThan(0);
        expect(profiles.every((link) => Boolean(link.attributes("aria-label")))).toBe(true);
    });

    it("points the menu toggle at the menu it opens and reports it open", async () => {
        const wrapper = await mountSuspended(SiteHeader);
        const toggle = wrapper.find("button[aria-controls]");

        await toggle.trigger("click");

        const menu = wrapper.find(`#${toggle.attributes("aria-controls")}`);
        expect([toggle.attributes("aria-expanded"), menu.isVisible()]).toEqual(["true", true]);
        expect(hrefsIn(menu.find("nav"))).toEqual(hrefsIn(wrapper.find("nav")));
    });

    it("closes the menu on Escape and hands focus back to its toggle", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-controls]");

        await toggle.trigger("click");
        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await nextTick();

        expect([toggle.attributes("aria-expanded"), document.activeElement]).toEqual([
            "false",
            toggle.element,
        ]);
        wrapper.unmount();
    });
});
