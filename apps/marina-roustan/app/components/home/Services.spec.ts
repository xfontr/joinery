import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it } from "vitest";
import Services from "./Services.vue";

const service = (title: string) => ({
    title,
    lead: "Lead.",
    body: "Body.",
    image: `/${title}.png`,
});

describe("service rows", () => {
    // The order class is the only trace of which side the illustration sits on
    it("moves every second illustration after its text, so the rows alternate sides", async () => {
        const wrapper = await mountSuspended(Services, {
            props: { items: [service("a"), service("b"), service("c")] },
        });

        const after = wrapper
            .findAll("article img")
            .map((image) => image.classes().includes("min-[56.25rem]:order-last"));

        expect(after).toEqual([false, true, false]);
    });
});
