import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import DocToc from "./DocToc.vue";

describe("DocToc", () => {
    it("lists the page's headings", async () => {
        const wrapper = await mountSuspended(DocToc, {
            props: { links: [{ id: "setup", text: "Setup", depth: 2 }] },
        });

        expect(wrapper.find("a[href='#setup']").exists()).toBe(true);
    });
});
