import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Form from "./Form.vue";

const MESSAGES = {
    contactForm: {
        errors: { invalid: "invalid value", long: "long value", required: "required value" },
    },
};

type Wrapper = Awaited<ReturnType<typeof mountSuspended>>;

const mount = () => mountSuspended(Form, { attachTo: document.body });

const fill = async (wrapper: Wrapper, name: string, reach: string, consent = true) => {
    await wrapper.find("input[autocomplete=name]").setValue(name);
    await wrapper.find("input[autocomplete=email]").setValue(reach);
    if (consent) await wrapper.find("[role=checkbox]").trigger("click");
};

const submit = async (wrapper: Wrapper) => {
    await wrapper.find("form").trigger("submit");
    await flushPromises();
};

describe("contact form", () => {
    beforeEach(() => {
        useNuxtApp().$i18n.mergeLocaleMessage("es", MESSAGES);
    });

    it("hands the trimmed fields on without a message, which is optional", async () => {
        const wrapper = await mount();

        await fill(wrapper, " Lucía Pérez ", " 696 444 088 ");
        await submit(wrapper);

        expect(wrapper.emitted("submit")).toEqual([
            [{ name: "Lucía Pérez", reach: "696 444 088", message: "", consent: true }],
        ]);
        wrapper.unmount();
    });

    it("holds the message back and moves focus to the first field that needs fixing", async () => {
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "6964");
        await submit(wrapper);

        const reach = wrapper.find("input[autocomplete=email]");
        expect(wrapper.emitted("submit")).toBeUndefined();
        expect(reach.attributes("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(reach.element);
        wrapper.unmount();
    });

    it("refuses to send without consent", async () => {
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "lucia@ejemplo.es", false);
        await submit(wrapper);

        expect(wrapper.emitted("submit")).toBeUndefined();
        expect(wrapper.text()).toContain("required value");
        wrapper.unmount();
    });

    it("clears an error as soon as it is fixed once the reader has tried to send", async () => {
        const wrapper = await mount();

        await fill(wrapper, "", "lucia@ejemplo.es");
        await submit(wrapper);
        await wrapper.find("input[autocomplete=name]").setValue("Lucía");

        await vi.waitFor(() => expect(wrapper.text()).not.toContain("required value"));
        wrapper.unmount();
    });
});
