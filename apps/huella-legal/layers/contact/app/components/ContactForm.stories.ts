import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { expect, mocked } from "storybook/test";

import type { FormPostStatus } from "#layers/forms/app/composables/useFormPost";
import { contactIn } from "#layers/contact/app/composables/__mocks__/useContact";
import { useContact } from "#layers/contact/app/composables/useContact";
import ContactForm from "./ContactForm.vue";

const meta: Meta<typeof ContactForm> = {
    component: ContactForm,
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
