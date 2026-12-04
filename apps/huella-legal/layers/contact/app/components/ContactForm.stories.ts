import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect, fn, mocked } from "storybook/test";
import { readonly, ref } from "vue";

import type { FormPostStatus } from "@joinery/forms/composables/useFormPost";
import { useContact } from "@joinery/forms/composables/useContact";
import ContactForm from "./ContactForm.vue";

/** A controller held in `status`, so a story shows one state and never sends a request. */
const contactIn = (status: FormPostStatus): ReturnType<typeof useContact> => ({
    status: readonly(ref(status)),
    errors: readonly(ref([])),
    failure: readonly(ref()),
    send: fn(),
});

const meta: Meta<typeof ContactForm> = {
    component: ContactForm,
    beforeEach: () => {
        mocked(useContact).mockImplementation(() => contactIn("idle"));
    },
};

export default meta;

type Story = StoryObj<typeof ContactForm>;

const holding = (status: FormPostStatus): Story => ({
    beforeEach: () => {
        mocked(useContact).mockImplementation(() => contactIn(status));
    },
});

export const Idle: Story = {};

export const Submitting: Story = holding("submitting");

export const Invalid: Story = {
    play: async ({ canvas, userEvent }) => {
        await userEvent.click(canvas.getByRole("button", { name: "Enviar mensaje" }));

        await expect(canvas.getByRole("textbox", { name: /Correo electrónico/ })).toHaveAttribute(
            "aria-invalid",
            "true",
        );
    },
};

export const Failed: Story = holding("error");

export const Success: Story = holding("success");
