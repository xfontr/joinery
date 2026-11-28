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
});
