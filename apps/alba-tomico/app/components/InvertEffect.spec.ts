import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it, vi } from "vitest";
import InvertEffect from "./InvertEffect.vue";

// The colour roles swap on this attribute, so it is the whole of what the toggle does
const theme = () => document.body.dataset.theme;

describe("invert toggle", () => {
    it("inverts the theme on one click and restores it on the next", async () => {
        const wrapper = await mountSuspended(InvertEffect);
        const toggle = wrapper.find("button");

        await vi.waitFor(() => expect(theme()).toBe("default"));

        await toggle.trigger("click");
        await vi.waitFor(() => expect(theme()).toBe("invert"));
        expect(toggle.attributes("aria-pressed")).toBe("true");

        await toggle.trigger("click");
        await vi.waitFor(() => expect(theme()).toBe("default"));
        expect(toggle.attributes("aria-pressed")).toBe("false");
    });

    // The lens inverts whatever it covers, so its circle is the inverted area itself
    it("grows the inverted area out of the toggle to cover the whole screen, and closes it again", async () => {
        const wrapper = await mountSuspended(InvertEffect);
        const toggle = wrapper.find("button");
        const radius = () =>
            Number(
                /circle\((\d+(?:\.\d+)?)px/.exec(
                    wrapper.find("[data-lens]").attributes("style") ?? "",
                )?.[1],
            );

        expect(radius()).toBe(0);

        await toggle.trigger("click");
        expect(radius()).toBeGreaterThanOrEqual(Math.hypot(innerWidth, innerHeight) / 2);

        await toggle.trigger("click");
        expect(radius()).toBe(0);
    });
});
