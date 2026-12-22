import type { BreadcrumbItem } from "@nuxt/ui";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import PageIntro from "./PageIntro.vue";

const global = { mocks: { $t: (key: string) => `t(${key})` } };

const props: { breadcrumbs: BreadcrumbItem[] } = {
    breadcrumbs: [
        { label: "Publicaciones", to: { name: "publications" } },
        { label: "Derecho penal" },
    ],
};

describe("page intro", () => {
    it("starts every breadcrumb at home and leaves the current page unlinked", async () => {
        const wrapper = await mountSuspended(PageIntro, { props, global });

        expect(wrapper.findAll("nav a").map((link) => link.attributes("href"))).toEqual([
            "/",
            "/publicaciones/",
        ]);
        expect(wrapper.find("nav").text()).toContain("Derecho penal");
    });

    it("sets an aside beside the body only when one is given", async () => {
        const bare = await mountSuspended(PageIntro, {
            props,
            global,
            slots: { default: () => "Cuerpo" },
        });

        const split = await mountSuspended(PageIntro, {
            props,
            global,
            slots: { default: () => "Cuerpo", aside: () => "Buscador" },
        });

        expect(bare.find(".lg\\:col-span-5").exists()).toBe(false);
        expect(split.find(".lg\\:col-span-5").text()).toBe("Buscador");
        expect(split.find(".lg\\:col-span-7").text()).toBe("Cuerpo");
    });
});
