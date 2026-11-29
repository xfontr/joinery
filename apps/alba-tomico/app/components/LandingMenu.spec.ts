import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { flushPromises } from "@vue/test-utils";
import { beforeEach, describe, expect, it } from "vitest";
import type { View, ViewName } from "#shared/types/View";
import LandingMenu from "./LandingMenu.vue";

const VIEWS = ["home", "work", "editorial", "travel", "still-life"] satisfies ViewName[];

const menu = () => document.querySelector("#teleports section");

beforeEach(() => {
    useMenu().value = false;
    document.body.innerHTML = "<div id='teleports'></div>";
});

describe("landing menu", () => {
    it("opens the full menu from the landing's toggle and says so to assistive tech", async () => {
        for (const name of VIEWS)
            serveEndpoint(
                `/api/views/${name}`,
                () => ({ name, photos: [], projects: [] }) satisfies View,
            );
        const wrapper = await mountSuspended(LandingMenu);
        const toggle = wrapper.find("nav button");

        expect(toggle.attributes("aria-expanded")).toBe("false");

        await toggle.trigger("click");
        await flushPromises();

        expect(menu()).not.toBeNull();
        expect(toggle.attributes("aria-expanded")).toBe("true");
        wrapper.unmount();
    });
});
