import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import PageIntro from "./PageIntro.vue";

describe("page intro", () => {
    it("is the page's h1, so a page built on it has exactly one", async () => {
        const wrapper = await mountSuspended(PageIntro, {
            props: { title: "Terapias", lead: "Lead." },
        });

        expect(wrapper.findAll("h1").map((heading) => heading.text())).toEqual(["Terapias"]);
    });
});
