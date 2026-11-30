import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";
import MenuBar from "./MenuBar.vue";

const CAROUSELS = {
    home: [],
    work: [{ src: "/salt.jpg", alt: "Salt", width: 1000, height: 1400, featured: true }],
    editorial: [],
    travel: [],
    "still-life": [],
} satisfies MenuPhotos;

const menu = () => document.querySelector("#teleports dialog");

// One card serves every item, so the photo it shows names the item it is showing
const card = () => menu()?.querySelector("img")?.getAttribute("alt");

const open = async () => {
    serveEndpoint("/api/menu", () => CAROUSELS);

    const wrapper = await mountSuspended(MenuBar);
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

        await vi.waitFor(() => expect(menu()).toBeNull());
        wrapper.unmount();
    });

    it("shows a view's carousel only while its item is hovered", async () => {
        const wrapper = await open();
        const work = [...menu()!.querySelectorAll("li")].find((item) =>
            item.querySelector("a[href='/work']"),
        )!;

        work.dispatchEvent(new MouseEvent("mouseenter"));
        await flushPromises();

        expect(card()).toBe("Salt");

        work.dispatchEvent(new MouseEvent("mouseleave"));

        await vi.waitFor(() => expect(card()).toBeUndefined());
        wrapper.unmount();
    });

    it("closes on Escape and hands focus back to the toggle, so a keyboard reader isn't stranded", async () => {
        serveEndpoint("/api/menu", () => CAROUSELS);
        const wrapper = await mountSuspended(MenuBar, { attachTo: document.body });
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

        expect(card()).toBe("Salt");
        wrapper.unmount();
    });

    it("tells assistive tech whether the menu is open", async () => {
        const wrapper = await open();

        expect(wrapper.find("nav button").attributes("aria-expanded")).toBe("false");
        expect(menu()!.querySelector("nav button")!.getAttribute("aria-expanded")).toBe("true");
        wrapper.unmount();
    });
});

describe("contact link on the contact page", () => {
    const transitions: string[][] = [];

    beforeEach(() => {
        transitions.length = 0;
        document.startViewTransition = ((options: StartViewTransitionOptions) => {
            transitions.push([...(options.types ?? [])]);
            void options.update?.();
            return {} as ViewTransition;
        }) as typeof document.startViewTransition;
    });

    afterEach(() => {
        Reflect.deleteProperty(document, "startViewTransition");
    });

    const clickContact = async (route: string) => {
        serveEndpoint("/api/menu", () => CAROUSELS);
        const wrapper = await mountSuspended(MenuBar, { route });
        await wrapper.find("nav a[href='/contact']").trigger("click");
        await flushPromises();
        wrapper.unmount();
    };

    it("knocks the page, since the link has nowhere to go", async () => {
        await clickContact("/contact");

        expect(transitions).toContainEqual(["bump"]);
    });

    it("leaves the knock out when the link really goes to contact", async () => {
        await clickContact("/work");

        expect(transitions).not.toContainEqual(["bump"]);
    });
});
