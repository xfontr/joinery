import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import EditorLetter from "./EditorLetter.vue";

describe("editor's letter", () => {
    it("reads the side note before the letter, as the page shows them", async () => {
        const wrapper = await mountSuspended(EditorLetter, {
            props: { eyebrow: "La editorial" },
            slots: { side: () => "Nota", default: () => "Carta" },
        });

        const text = wrapper.text();

        expect(text.indexOf("Nota")).toBeLessThan(text.indexOf("Carta"));
    });
});
