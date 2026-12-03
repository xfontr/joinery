import { mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it, vi } from "vitest";
import { nextTick } from "vue";
import CallBar from "./CallBar.vue";

const scrollTo = (y: number) => {
    vi.spyOn(window, "scrollY", "get").mockReturnValue(y);
    window.dispatchEvent(new Event("scroll"));
};

describe("call bar", () => {
    it("stays out of the tab order while the hero's own buttons are on screen", async () => {
        const wrapper = await mountSuspended(CallBar);

        expect(wrapper.find("nav").attributes("inert")).toBeDefined();
    });

    it("comes up once the hero has scrolled away", async () => {
        const wrapper = await mountSuspended(CallBar);

        scrollTo(window.innerHeight);
        await nextTick();

        expect(wrapper.find("nav").attributes("inert")).toBeUndefined();
    });

    it("goes back down when the reader scrolls back to the hero", async () => {
        const wrapper = await mountSuspended(CallBar);

        scrollTo(window.innerHeight);
        await nextTick();
        scrollTo(0);
        await nextTick();

        expect(wrapper.find("nav").attributes("inert")).toBeDefined();
    });
});
