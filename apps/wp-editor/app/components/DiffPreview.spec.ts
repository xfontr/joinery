import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import DiffPreview from "./DiffPreview.vue";

describe("DiffPreview", () => {
    it("marks the removed words in the original and the added ones in the proposal", async () => {
        const wrapper = await mountSuspended(DiffPreview, {
            props: { before: "<p>Hola mundo</p>", after: "<p>Hola gente</p>" },
        });

        const doc = (title: string) =>
            wrapper.find(`iframe[title="${title}"]`).attributes("srcdoc");

        expect(doc("Original")).toMatch(/<del>mundo<\/del>/);
        expect(doc("Original")).not.toMatch(/<ins>/);
        expect(doc("Proposed")).toMatch(/<ins>gente<\/ins>/);
        expect(doc("Proposed")).not.toMatch(/<del>/);
    });
});
