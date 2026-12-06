import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import App from "./app.vue";

const global = {
    stubs: {
        NuxtLayout: { template: "<div data-shell='layout'><slot /></div>" },
        NuxtPage: { template: "<div data-shell='page' />" },
    },
};

describe("app shell", () => {
    it("renders every page inside the layout, so none ships without the document head", async () => {
        const wrapper = await mountSuspended(App, { global });

        expect(wrapper.find("[data-shell='layout'] [data-shell='page']").exists()).toBe(true);
    });
});
