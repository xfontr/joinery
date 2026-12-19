import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Concerns from "./Concerns.vue";

describe("concern list", () => {
    it("anchors each concern at an accent-free id, so a link from another page lands on it", async () => {
        const wrapper = await mountSuspended(Concerns, {
            props: { items: [{ title: "Después de un trauma", detail: "Detalle." }] },
        });

        expect(wrapper.find("li").attributes("id")).toBe("tema-despues-de-un-trauma");
    });
});
