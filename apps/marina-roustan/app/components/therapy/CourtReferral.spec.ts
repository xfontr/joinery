import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import CourtReferral from "./CourtReferral.vue";

describe("court-referral card", () => {
    it("offers both the contact section and the trajectory a court will want to check", async () => {
        const wrapper = await mountSuspended(CourtReferral);

        expect(wrapper.findAll("a").map((link) => link.attributes("href"))).toEqual([
            "/#contacto",
            "/sobre-mi/",
        ]);
    });
});
