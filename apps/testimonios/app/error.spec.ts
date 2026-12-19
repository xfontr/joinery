import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "./error.vue";

const { useErrorHead, reloadNuxtApp } = vi.hoisted(() => ({
    useErrorHead: vi.fn(),
    reloadNuxtApp: vi.fn(),
}));

mockNuxtImport("useErrorHead", () => useErrorHead);
mockNuxtImport("reloadNuxtApp", () => reloadNuxtApp);

const global = {
    stubs: { NuxtLayout: { template: "<div data-shell='layout'><slot /></div>" } },
};

const mountError = (status: number) =>
    mountSuspended(ErrorPage, {
        props: {
            error: { status, message: "Upstream unreachable", stack: "Error at fetch" } as never,
        },
        global,
    });

describe("error page", () => {
    it("renders inside the layout, so a reader who lands on it keeps the site's frame", async () => {
        const wrapper = await mountError(404);

        expect(wrapper.find("[data-shell='layout'] [data-error]").exists()).toBe(true);
    });

    it("tells a 404 from a server error, so a missing page never reads as an outage", async () => {
        expect((await mountError(404)).find("[data-error='not-found']").exists()).toBe(true);
        expect((await mountError(500)).find("[data-error='server']").exists()).toBe(true);
    });

    it("heads the page from the status it shows, through the baseline's error head", async () => {
        await mountError(503);

        const [status] = useErrorHead.mock.calls.at(-1) as [() => number];

        expect(status()).toBe(503);
    });

    it("never shows a reader the message or the stack", async () => {
        const wrapper = await mountError(500);

        expect(wrapper.text()).not.toContain("Upstream unreachable");
        expect(wrapper.text()).not.toContain("at fetch");
    });

    it("gives a missing page a way back to the home page", async () => {
        const wrapper = await mountError(404);

        expect(wrapper.find("[data-error='not-found'] a[href='/']").exists()).toBe(true);
    });

    it("offers a server error a retry that reloads the app, not only a way home", async () => {
        const wrapper = await mountError(500);

        await wrapper.find("[data-error='server'] button").trigger("click");

        expect(reloadNuxtApp).toHaveBeenCalledWith({ force: true });
    });
});
