import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import FormSuccessPanel from "./FormSuccessPanel.vue";

// The package installs no Nuxt UI of its own; the app that extends it does
const global = { stubs: { UIcon: true } };

describe("success panel", () => {
    it("takes focus to its heading on mount, since it replaces the form and the submit button that held focus", async () => {
        const wrapper = await mountSuspended(FormSuccessPanel, {
            global,
            props: { title: "Recibido." },
            attachTo: document.body,
        });

        expect(document.activeElement?.tagName).toBe("H3");
        expect(document.activeElement?.textContent?.trim()).toBe("Recibido.");
        wrapper.unmount();
    });

    it("ranks its heading under the one it sits beneath, so a page's outline never skips a level", async () => {
        const wrapper = await mountSuspended(FormSuccessPanel, {
            global,
            props: { title: "Recibido.", level: 2 },
        });

        expect(wrapper.find("h2").text()).toBe("Recibido.");
        expect(wrapper.find("h3").exists()).toBe(false);
    });

    it("renders the slot as the body, and drops the paragraph without one", async () => {
        const withBody = await mountSuspended(FormSuccessPanel, {
            global,
            props: { title: "Recibido." },
            slots: { default: () => "Te escribiremos pronto." },
        });
        const without = await mountSuspended(FormSuccessPanel, {
            global,
            props: { title: "Recibido." },
        });

        expect(withBody.find("p").text()).toBe("Te escribiremos pronto.");
        expect(without.find("p").exists()).toBe(false);
    });
});
