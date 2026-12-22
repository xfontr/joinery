import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it } from "vitest";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";
import MenuFull from "./Full.vue";

const CAROUSELS = {
    home: [],
    work: [],
    editorial: [],
    travel: [],
    "still-life": [],
} satisfies MenuPhotos;

const page = () => document.getElementById("__nuxt")!;
const opener = () => document.getElementById("opener")!;
const menu = () => document.querySelector("#teleports dialog");

const openMenu = async () => {
    serveEndpoint("/api/menu", () => CAROUSELS);
    const wrapper = await mountSuspended(MenuFull);
    opener().focus();
    useMenu().value = true;
    await flushPromises();

    return wrapper;
};

const closeMenu = async () => {
    useMenu().value = false;
    await flushPromises();
};

beforeEach(() => {
    useMenu().value = false;
    document.body.innerHTML =
        "<div id='__nuxt'><button id='opener'>Menu</button></div><div id='teleports'></div>";
});

describe("full menu", () => {
    it("moves focus to its first link when it opens", async () => {
        const wrapper = await openMenu();

        expect(document.activeElement).toBe(menu()?.querySelector("ul a"));
        wrapper.unmount();
    });

    it("shuts the page behind it to assistive tech and the keyboard while open", async () => {
        const wrapper = await openMenu();
        expect(page().hasAttribute("inert")).toBe(true);

        await closeMenu();

        expect(page().hasAttribute("inert")).toBe(false);
        wrapper.unmount();
    });

    it("closes on Escape and hands focus back to what opened it", async () => {
        const wrapper = await openMenu();

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        await flushPromises();

        expect(useMenu().value).toBe(false);
        expect(document.activeElement).toBe(opener());
        wrapper.unmount();
    });

    it("never leaves the page inert once it is gone", async () => {
        const wrapper = await openMenu();

        wrapper.unmount();

        expect(page().hasAttribute("inert")).toBe(false);
    });
});
