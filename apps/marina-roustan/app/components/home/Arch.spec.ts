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

    // Two drawings sharing one id would mirror the first drawing's chair into the second
    it("mirrors each drawing's own chair when a page holds two", async () => {
        const wrapper = await mountSuspended(Twice);

        const uses = wrapper.findAll("use").map((use) => use.attributes("href"));
        const chairs = wrapper.findAll("g[id]").map((chair) => `#${chair.attributes("id")}`);

        expect(uses).toEqual(chairs);
        expect(new Set(chairs).size).toBe(2);
    });
});
