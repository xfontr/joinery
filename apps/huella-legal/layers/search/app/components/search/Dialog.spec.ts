import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SearchDialog from "./Dialog.vue";
import type { Home } from "#layers/articles/server/mappers/home";

const mounted: { unmount: () => void }[] = [];

const EMPTY_HOME: Home = { latest: [], recent: [], theses: [], subjects: [], formats: [] };

beforeEach(() => {
    clearNuxtData();
    serveEndpoint("/api/home", () => EMPTY_HOME);
});

const mountDialog = async () => {
    const wrapper = await mountSuspended(SearchDialog, {
        route: "/",
        global: { mocks: { $t: (key: string) => `t(${key})` } },
    });

    mounted.push(wrapper);

    return wrapper;
};

const dialog = () =>
    vi.waitFor(() => {
        const found = document.body.querySelector("[role='dialog']");
        expect(found).not.toBeNull();

        return found!;
    });

afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe("search dialog", () => {
    it("is a link to the results page until hydration, so search works without JS", async () => {
        const wrapper = await mountDialog();

        expect(wrapper.find("a").attributes("href")).toBe("/buscar/");
    });

    it("opens in place instead of following the link once the page is live", async () => {
        const wrapper = await mountDialog();
        const before = useRouter().currentRoute.value.fullPath;

        await wrapper.find("a").trigger("click");

        expect((await dialog()).getAttribute("aria-labelledby")).not.toBeNull();
        expect(useRouter().currentRoute.value.fullPath).toBe(before);
    });

    it("opens from the / shortcut, the key readers bring from other sites", async () => {
        await mountDialog();

        document.dispatchEvent(new KeyboardEvent("keydown", { key: "/", bubbles: true }));

        expect(await dialog()).toBeTruthy();
    });

    it("closes when the route changes, so a followed result is not hidden behind it", async () => {
        const wrapper = await mountDialog();
        await wrapper.find("a").trigger("click");
        await dialog();

        await useRouter().push("/buscar/?query=dolo");

        await vi.waitFor(() => expect(document.body.querySelector("[role='dialog']")).toBeNull());
    });
});
