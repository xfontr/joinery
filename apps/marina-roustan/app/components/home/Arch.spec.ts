import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import Arch from "./Arch.vue";

const Twice = defineComponent({ render: () => [h(Arch), h(Arch)] });

describe("arch illustration", () => {
    it("is decoration a screen reader skips", async () => {
        const wrapper = await mountSuspended(Arch);

        expect(wrapper.find("svg").attributes("aria-hidden")).toBe("true");
    });

    // Two drawings sharing one id would clip the second sun to the first drawing's sky
    it("clips each drawing's sun to its own sky when a page holds two", async () => {
        const wrapper = await mountSuspended(Twice);

        const clipped = wrapper
            .findAll("g[clip-path]")
            .map((group) => group.attributes("clip-path"));

        const skies = wrapper.findAll("clipPath").map((sky) => `url(#${sky.attributes("id")})`);

        expect(clipped).toEqual(skies);
        expect(new Set(skies).size).toBe(2);
    });
});
