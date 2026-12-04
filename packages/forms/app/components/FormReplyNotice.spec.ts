import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it, vi } from "vitest";
import FormReplyNotice from "./FormReplyNotice.vue";

const props = { title: "slow", description: "slower than usual" };

// The package installs no Nuxt UI of its own; the app that extends it does
const global = {
    stubs: {
        UAlert: {
            props: ["title", "description"],
            template: "<p>{{ title }} {{ description }}</p>",
        },
    },
};

beforeEach(() => {
    clearNuxtData();
});

describe("reply notice", () => {
    it("warns until the last slow day has passed", async () => {
        serveEndpoint("/api/replies", () => ({ slowUntil: "2026-08-31" }));

        const wrapper = await mountSuspended(FormReplyNotice, { props, global });

        await vi.waitFor(() => expect(wrapper.text()).toContain("slower than usual"));
    });

    it("renders nothing at the usual pace, so the forms look as they always have", async () => {
        let asked = false;

        serveEndpoint("/api/replies", () => {
            asked = true;

            return {};
        });

        const wrapper = await mountSuspended(FormReplyNotice, { props, global });

        await vi.waitFor(() => expect(asked).toBe(true));
        await flushPromises();
        expect(wrapper.text()).toBe("");
    });
});
