import { passingChallenge, rejectWith, serveForm } from "@joinery/forms/testing";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises, type VueWrapper } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Form from "./Form.vue";

const ENDPOINT = "/api/contact";

const { FormChallenge } = passingChallenge();

const FIELDS = {
    name: "input[autocomplete=name]",
    email: "input[autocomplete=email]",
    message: "textarea",
} as const;

const READER = {
    name: "Jordi Puig",
    email: "jordi@ejemplo.es",
    message: "Quisiera aparecer en el próximo volumen.",
};

type Entry = Partial<Record<keyof typeof FIELDS, string>> & { consent?: boolean };

/** Mounts the form, types `entry` over the reader's defaults and submits it. */
const sendForm = async (entry: Entry = {}) => {
    const form = (await mountSuspended(Form, {
        attachTo: document.body,
        global: { stubs: { FormChallenge } },
    })) as VueWrapper;

    const { consent = true, ...typed } = { ...READER, ...entry };

    for (const [field, value] of Object.entries(typed))
        await form.find(FIELDS[field as keyof typeof FIELDS]).setValue(value);
    if (consent) await form.find("[role=checkbox]").trigger("click");

    await form.find("form").trigger("submit");
    await flushPromises();

    return form;
};

describe("contact form", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        useNuxtApp().$i18n.mergeLocaleMessage("es", {
            contactForm: {
                error: { title: "send failed" },
                errors: { invalid: "is invalid", long: "is long", required: "is required" },
                success: { title: "sent" },
            },
        });
    });

    it("posts the trimmed fields, the consent and an empty honeypot, then shows the success panel", async () => {
        const posted = serveForm(ENDPOINT);
        const form = await sendForm({ name: " Jordi Puig ", email: " jordi@ejemplo.es " });

        await vi.waitFor(() => expect(form.text()).toContain("sent"));
        expect(posted).toEqual([{ ...READER, consent: true, honeypot: "", token: "tok" }]);
        expect(form.find("form").exists()).toBe(false);
        form.unmount();
    });

    it("keeps what the reader wrote and raises an alert when the send fails", async () => {
        serveForm(ENDPOINT, rejectWith(502));
        const form = await sendForm();

        await vi.waitFor(() => expect(form.find("[role=alert]").text()).toContain("send failed"));
        expect((form.find(FIELDS.name).element as HTMLInputElement).value).toBe(READER.name);
        form.unmount();
    });

    it.each([
        ["the server refuses it", rejectWith(422, [{ name: "email", message: "invalid" }]), 1],
        ["it is wrong before sending", undefined, 0],
    ] as const)("marks the email field and focuses it when %s", async (_, respond, posts) => {
        const posted = serveForm(ENDPOINT, respond);
        const form = await sendForm(respond ? {} : { email: "jordi@" });
        const email = form.find(FIELDS.email);

        await vi.waitFor(() => expect(email.attributes("aria-invalid")).toBe("true"));
        expect(form.text()).toContain("is invalid");
        expect(document.activeElement).toBe(email.element);
        expect(posted).toHaveLength(posts);
        form.unmount();
    });

    it("refuses to send without consent", async () => {
        const posted = serveForm(ENDPOINT);
        const form = await sendForm({ consent: false });

        expect(form.text()).toContain("is required");
        expect(posted).toHaveLength(0);
        form.unmount();
    });

    it("clears an error as soon as it is fixed once the reader has tried to send", async () => {
        serveForm(ENDPOINT);
        const form = await sendForm({ name: "" });

        await form.find(FIELDS.name).setValue("Jordi");

        await vi.waitFor(() => expect(form.text()).not.toContain("is required"));
        form.unmount();
    });
});
