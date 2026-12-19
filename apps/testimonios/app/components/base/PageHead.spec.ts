import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import PageHead from "./PageHead.vue";

describe("page head", () => {
    it("titles the page with its only h1", async () => {
        const wrapper = await mountSuspended(PageHead, {
            props: { title: "Prólogos", eyebrow: "Colección" },
        });

        expect(wrapper.find("h1").text()).toBe("Prólogos");
    });
});
