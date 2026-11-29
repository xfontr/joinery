import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it } from "vitest";
import type { Photo } from "#shared/types/Photo";
import type { View, ViewName } from "#shared/types/View";
import NavigationMenu from "./NavigationMenu.vue";

const photo = (src: string, featured: boolean) =>
    ({ src, alt: src, width: 1200, height: 1600, featured }) satisfies Photo;

const VIEWS = {
    home: { name: "home", photos: [photo("/home-0.jpg", true)], projects: [] },
    work: {
        name: "work",
        photos: [],
        projects: [
            {
                slug: "salt",
                title: "Salt",
                photos: [photo("/salt-0.jpg", false), photo("/salt-1.jpg", true)],
            },
        ],
    },
    editorial: { name: "editorial", photos: [], projects: [] },
    travel: { name: "travel", photos: [], projects: [] },
    "still-life": { name: "still-life", photos: [], projects: [] },
} satisfies Partial<Record<ViewName, View>>;

const menu = () => document.querySelector("#teleports section");

const open = async () => {
    for (const view of Object.values(VIEWS)) serveEndpoint(`/api/views/${view.name}`, () => view);

    const wrapper = await mountSuspended(NavigationMenu);
    await flushPromises();
    await wrapper.find("nav button").trigger("click");
    await flushPromises();

    return wrapper;
};

beforeEach(() => {
    useMenu().value = false;
    document.body.innerHTML = "<div id='teleports'></div>";
});

describe("navigation menu", () => {
    it("opens the full menu and closes it again from the bar inside it", async () => {
        const wrapper = await open();

        expect(menu()).not.toBeNull();

        menu()!.querySelector<HTMLButtonElement>("nav button")!.click();
        await flushPromises();

        expect(menu()).toBeNull();
        wrapper.unmount();
    });

    it("closes the full menu when the reader heads to contact", async () => {
        const wrapper = await open();

        menu()!.querySelector<HTMLAnchorElement>("nav a[href='/contact']")!.click();
        await flushPromises();

        expect(menu()).toBeNull();
        wrapper.unmount();
    });

    it("shows only a project view's featured photos while its item is hovered", async () => {
        const wrapper = await open();
        const work = [...menu()!.querySelectorAll("li")].find((item) =>
            item.querySelector("a[href='/work']"),
        )!;

        work.dispatchEvent(new MouseEvent("mouseenter"));
        await flushPromises();

        expect(work.querySelector("img")?.getAttribute("src")).toBe("/salt-1.jpg");

        work.dispatchEvent(new MouseEvent("mouseleave"));
        await flushPromises();

        expect(work.querySelector("img")).toBeNull();
        wrapper.unmount();
    });

    it("closes on Escape and hands focus back to the toggle, so a keyboard reader isn't stranded", async () => {
        for (const view of Object.values(VIEWS))
            serveEndpoint(`/api/views/${view.name}`, () => view);
        const wrapper = await mountSuspended(NavigationMenu, { attachTo: document.body });
        await flushPromises();
        const toggle = wrapper.find("nav button").element as HTMLButtonElement;
        toggle.focus();
        toggle.click();
        await flushPromises();

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        await flushPromises();

        expect(menu()).toBeNull();
        expect(document.activeElement).toBe(toggle);
        wrapper.unmount();
    });

    it("moves focus into the menu when it opens, so Tab never walks the page behind it", async () => {
        const wrapper = await open();
        await flushPromises();

        expect(menu()!.contains(document.activeElement)).toBe(true);
        wrapper.unmount();
    });

    it("shows a view's photos when its item takes focus, as hovering does", async () => {
        const wrapper = await open();
        const work = [...menu()!.querySelectorAll("li")].find((item) =>
            item.querySelector("a[href='/work']"),
        )!;

        work.querySelector("a")!.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        await flushPromises();

        expect(work.querySelector("img")?.getAttribute("src")).toBe("/salt-1.jpg");
        wrapper.unmount();
    });

    it("tells assistive tech whether the menu is open", async () => {
        const wrapper = await open();

        expect(wrapper.find("nav button").attributes("aria-expanded")).toBe("false");
        expect(menu()!.querySelector("nav button")!.getAttribute("aria-expanded")).toBe("true");
        wrapper.unmount();
    });
});
