import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Areas from "./Areas.vue";

describe("areas grid", () => {
    it("heads each area one level under the section, keeping the outline a screen reader walks", async () => {
        const wrapper = await mountSuspended(Areas, {
            props: { items: [{ title: "Ansiedad", body: "Texto." }] },
        });

        expect([wrapper.findAll("h2").length, wrapper.findAll("h3").map((h) => h.text())]).toEqual([
            1,
            ["Ansiedad"],
        ]);
    });
});
