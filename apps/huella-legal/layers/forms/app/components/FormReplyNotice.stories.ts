import type { Meta, StoryObj } from "@storybook/vue3-vite";

import FormReplyNotice from "@joinery/forms/components/FormReplyNotice.vue";

const meta: Meta<typeof FormReplyNotice> = {
    component: FormReplyNotice,
    args: {
        title: "Ahora respondemos más despacio",
        description:
            "Tu mensaje nos llega igual, pero estos días tardaremos más de lo habitual en contestarte.",
    },
};

export default meta;

type Story = StoryObj<typeof FormReplyNotice>;

export const Slow: Story = {};
