import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import FormSuccessPanel from "./FormSuccessPanel.vue";

const TITLE = "Mensaje enviado";

describe("success panel", () => {
    it.each([
        [undefined, "H3"],
        [2, "H2"],
    ] as const)(
        "ranks its heading at level %s as %s and takes focus there, since it replaces the form that held it",
        async (level, tag) => {
            const panel = await mountSuspended(FormSuccessPanel, {
                props: { title: TITLE, level },
                attachTo: document.body,
            });

            expect(document.activeElement?.tagName).toBe(tag);
            expect(panel.find(tag.toLowerCase()).text()).toBe(TITLE);
            panel.unmount();
        },
    );

    it.each([
        ["with a body", { default: () => "Le responderemos pronto." }, true],
        ["without one", {}, false],
    ])("renders a paragraph only %s", async (_, slots, shown) => {
        const panel = await mountSuspended(FormSuccessPanel, { props: { title: TITLE }, slots });

        expect(panel.find("p").exists()).toBe(shown);
    });
});
