import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { DOMWrapper } from "@vue/test-utils";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import SiteHeader from "./SiteHeader.vue";

// Every section has a page now, so one is taken away to stand for a section not built yet
const UNBUILT = "reconocimientos";

// The menu's chunk loads on first open
const openMenu = () =>
    vi.waitFor(() => {
        const dialog = document.querySelector("[role='dialog']");

        if (!dialog) throw new Error("the menu has not opened");

        return dialog;
    });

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

    it("opens a menu that links the same sections, and reports it open on its toggle", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");

        const menu = await openMenu();
        const links = [...menu.querySelectorAll("nav a")].map((link) => link.getAttribute("href"));

        expect([toggle.attributes("aria-expanded"), links]).toEqual([
            "true",
            hrefsIn(wrapper.find("nav")),
        ]);
        wrapper.unmount();
    });

    it("closes the menu on Escape", async () => {
        const wrapper = await mountSuspended(SiteHeader, { attachTo: document.body });
        const toggle = wrapper.find("button[aria-expanded]");

        await toggle.trigger("click");
        const menu = await openMenu();
        menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

        await vi.waitFor(() => expect(toggle.attributes("aria-expanded")).toBe("false"));
        wrapper.unmount();
    });
});
