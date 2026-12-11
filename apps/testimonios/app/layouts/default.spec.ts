import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import DefaultLayout from "./default.vue";

describe("default layout", () => {
    it("opens with a skip link that lands on the page's one main landmark", async () => {
        const wrapper = await mountSuspended(DefaultLayout, {
            slots: { default: () => "Contenido" },
        });

        const skip = wrapper.find("a");
        const mains = wrapper.findAll("main");

        expect(mains).toHaveLength(1);
        expect(skip.attributes("href")).toBe(`#${mains[0]?.attributes("id")}`);
        expect(mains[0]?.text()).toBe("Contenido");
    });
});
