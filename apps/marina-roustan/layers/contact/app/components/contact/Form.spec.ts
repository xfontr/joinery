import { passingChallenge, rejectWith, serveForm } from "@joinery/forms/testing";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Form from "./Form.vue";

const MESSAGES = {
    contactForm: {
        error: { description: "error description", title: "error title" },
        errors: {
            invalid: "invalid value",
            long: "long value",
            reach: "reach value",
            required: "required value",
        },
        success: { description: "success description", title: "success title" },
    },
};

const { FormChallenge } = passingChallenge();

type Wrapper = Awaited<ReturnType<typeof mountSuspended>>;

const mount = () =>
    mountSuspended(Form, { attachTo: document.body, global: { stubs: { FormChallenge } } });

interface Fields {
    name?: string;
    email?: string;
    phone?: string;
    consent?: boolean;
}

const fill = async (
    wrapper: Wrapper,
    { name = "Lucía Pérez", email = "lucia@ejemplo.es", phone = "", consent = true }: Fields = {},
) => {
    await wrapper.find("input[autocomplete=name]").setValue(name);
    await wrapper.find("input[autocomplete=email]").setValue(email);
    await wrapper.find("input[autocomplete=tel]").setValue(phone);
    if (consent) await wrapper.find("[role=checkbox]").trigger("click");
};

const submit = async (wrapper: Wrapper) => {
    await wrapper.find("form").trigger("submit");
    await flushPromises();
};

describe("contact form", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useNuxtApp().$i18n.mergeLocaleMessage("es", MESSAGES);
    });

    it("sends the trimmed fields, the consent and an empty honeypot through the challenge", async () => {
        const received = serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper, { name: " Lucía Pérez ", email: "", phone: " 696 444 088 " });
        await submit(wrapper);

        await vi.waitFor(() => expect(received).toHaveLength(1));
        expect(received[0]).toEqual({
            name: "Lucía Pérez",
            email: "",
            phone: "696 444 088",
            message: "",
            consent: true,
            honeypot: "",
            token: "tok",
        });
        wrapper.unmount();
    });

    it("replaces itself with the success panel once the message is sent", async () => {
        serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper);
        await submit(wrapper);

        await vi.waitFor(() => expect(wrapper.text()).toContain("success title"));
        expect(wrapper.find("form").exists()).toBe(false);
        wrapper.unmount();
    });

    it("keeps what the reader wrote and says so when the send fails", async () => {
        serveForm("/api/contact", rejectWith(502));
        const wrapper = await mount();

        await fill(wrapper);
        await submit(wrapper);

        await vi.waitFor(() =>
            expect(wrapper.find("[role=alert]").text()).toContain("error title"),
        );
        expect((wrapper.find("input[autocomplete=name]").element as HTMLInputElement).value).toBe(
            "Lucía Pérez",
        );
        wrapper.unmount();
    });

    it("puts a field the server refused back on its field and focuses it", async () => {
        serveForm("/api/contact", rejectWith(422, [{ name: "email", message: "invalid" }]));
        const wrapper = await mount();

        await fill(wrapper);
        await submit(wrapper);

        const email = wrapper.find("input[autocomplete=email]");
        await vi.waitFor(() => expect(email.attributes("aria-invalid")).toBe("true"));
        expect(wrapper.text()).toContain("invalid value");
        expect(document.activeElement).toBe(email.element);
        wrapper.unmount();
    });

    it("holds the message back and moves focus to the first field that needs fixing", async () => {
        const received = serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper, { email: "", phone: "6964" });
        await submit(wrapper);

        const phone = wrapper.find("input[autocomplete=tel]");
        expect(received).toHaveLength(0);
        expect(phone.attributes("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(phone.element);
        wrapper.unmount();
    });

    it("asks for an email or a phone on the email field, ahead of a later error", async () => {
        const received = serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper, { email: "", consent: false });
        await submit(wrapper);

        const email = wrapper.find("input[autocomplete=email]");
        expect(received).toHaveLength(0);
        expect(wrapper.text()).toContain("reach value");
        expect(document.activeElement).toBe(email.element);
        wrapper.unmount();
    });

    it("refuses to send without consent", async () => {
        const received = serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper, { consent: false });
        await submit(wrapper);

        expect(received).toHaveLength(0);
        expect(wrapper.text()).toContain("required value");
        wrapper.unmount();
    });

    it("clears an error as soon as it is fixed once the reader has tried to send", async () => {
        serveForm("/api/contact");
        const wrapper = await mount();

        await fill(wrapper, { name: "" });
        await submit(wrapper);
        await wrapper.find("input[autocomplete=name]").setValue("Lucía");

        await vi.waitFor(() => expect(wrapper.text()).not.toContain("required value"));
        wrapper.unmount();
    });
});
