import { serveEndpoint, slotStub } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { createError, readBody } from "h3";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Form from "./Form.vue";

const MESSAGES = {
    contactForm: {
        error: { description: "error description", title: "error title" },
        errors: { invalid: "invalid value", long: "long value", required: "required value" },
        success: { description: "success description", title: "success title" },
    },
};

const challenge = vi.hoisted(() =>
    vi.fn((send: (token: string) => Promise<unknown>) => send("tok")),
);

const FormChallenge = slotStub({ challenge });

const serveContact = (respond: () => unknown = () => ({})) => {
    const received: unknown[] = [];

    serveEndpoint("/api/contact", async (event) => {
        received.push(await readBody(event));

        return respond();
    });

    return received;
};

const rejectWith = (statusCode: number, data?: unknown) => () => {
    throw createError({ statusCode, data });
};

type Wrapper = Awaited<ReturnType<typeof mountSuspended>>;

const mount = () =>
    mountSuspended(Form, { attachTo: document.body, global: { stubs: { FormChallenge } } });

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
        vi.clearAllMocks();
        useNuxtApp().$i18n.mergeLocaleMessage("es", MESSAGES);
    });

    it("sends the trimmed fields, the consent and an empty honeypot through the challenge", async () => {
        const received = serveContact();
        const wrapper = await mount();

        await fill(wrapper, " Lucía Pérez ", " 696 444 088 ");
        await submit(wrapper);

        await vi.waitFor(() => expect(received).toHaveLength(1));
        expect(received[0]).toEqual({
            name: "Lucía Pérez",
            reach: "696 444 088",
            message: "",
            consent: true,
            honeypot: "",
            token: "tok",
        });
        wrapper.unmount();
    });

    it("replaces itself with the success panel once the message is sent", async () => {
        serveContact();
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "lucia@ejemplo.es");
        await submit(wrapper);

        await vi.waitFor(() => expect(wrapper.text()).toContain("success title"));
        expect(wrapper.find("form").exists()).toBe(false);
        wrapper.unmount();
    });

    it("keeps what the reader wrote and says so when the send fails", async () => {
        serveContact(rejectWith(502));
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "lucia@ejemplo.es");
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
        serveContact(rejectWith(422, [{ name: "reach", message: "invalid" }]));
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "lucia@ejemplo.es");
        await submit(wrapper);

        const reach = wrapper.find("input[autocomplete=email]");
        await vi.waitFor(() => expect(reach.attributes("aria-invalid")).toBe("true"));
        expect(wrapper.text()).toContain("invalid value");
        expect(document.activeElement).toBe(reach.element);
        wrapper.unmount();
    });

    it("holds the message back and moves focus to the first field that needs fixing", async () => {
        const received = serveContact();
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "6964");
        await submit(wrapper);

        const reach = wrapper.find("input[autocomplete=email]");
        expect(received).toHaveLength(0);
        expect(reach.attributes("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(reach.element);
        wrapper.unmount();
    });

    it("refuses to send without consent", async () => {
        const received = serveContact();
        const wrapper = await mount();

        await fill(wrapper, "Lucía Pérez", "lucia@ejemplo.es", false);
        await submit(wrapper);

        expect(received).toHaveLength(0);
        expect(wrapper.text()).toContain("required value");
        wrapper.unmount();
    });

    it("clears an error as soon as it is fixed once the reader has tried to send", async () => {
        serveContact();
        const wrapper = await mount();

        await fill(wrapper, "", "lucia@ejemplo.es");
        await submit(wrapper);
        await wrapper.find("input[autocomplete=name]").setValue("Lucía");

        await vi.waitFor(() => expect(wrapper.text()).not.toContain("required value"));
        wrapper.unmount();
    });
});
