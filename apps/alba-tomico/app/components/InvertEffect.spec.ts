import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import InvertEffect from "./InvertEffect.vue";

// The colour roles swap on this attribute, so it is the whole of what the toggle does
const theme = () => document.body.dataset.theme;

const toggle = () => document.querySelector<HTMLButtonElement>("#teleports button")!;

const click = async () => {
    toggle().click();
    await flushPromises();
};

beforeEach(() => {
    document.body.innerHTML = "<div id='__nuxt'></div><div id='teleports'></div>";
});

describe("invert toggle", () => {
    it("inverts the theme on one click and restores it on the next", async () => {
        await mountSuspended(InvertEffect);

        await vi.waitFor(() => expect(theme()).toBe("default"));

        await click();
        await vi.waitFor(() => expect(theme()).toBe("invert"));
        expect(toggle().getAttribute("aria-pressed")).toBe("true");

        await click();
        await vi.waitFor(() => expect(theme()).toBe("default"));
        expect(toggle().getAttribute("aria-pressed")).toBe("false");
    });

    it("stays usable while the open menu makes the app root inert", async () => {
        await mountSuspended(InvertEffect);
        document.getElementById("__nuxt")!.toggleAttribute("inert", true);

        expect(toggle().closest("[inert]")).toBeNull();
    });
});
