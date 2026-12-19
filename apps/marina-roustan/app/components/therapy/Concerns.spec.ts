import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Concerns from "./Concerns.vue";

describe("concern list", () => {
    // `/libro-cancer/` redirects to `#tema-cancer`, which must outlive a retitled concern
    it("anchors each concern at its own anchor, never one derived from its title", async () => {
        const wrapper = await mountSuspended(Concerns, {
            props: {
                items: [{ title: "Cáncer y familia", anchor: "tema-cancer", detail: "Detalle." }],
            },
        });

        expect(wrapper.find("li").attributes("id")).toBe("tema-cancer");
    });
});
