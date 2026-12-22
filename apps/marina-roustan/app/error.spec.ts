import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ErrorPage from "./error.vue";

const head = vi.hoisted(() => ({ useErrorHead: vi.fn(), reloadNuxtApp: vi.fn() }));

const translate = (key: string, params?: Record<string, unknown>) =>
    params ? `t(${key}, ${JSON.stringify(params)})` : `t(${key})`;

mockNuxtImport("useErrorHead", () => head.useErrorHead);
mockNuxtImport("reloadNuxtApp", () => head.reloadNuxtApp);

const global = {
    mocks: { $t: translate },
    stubs: { NuxtLayout: { template: "<div data-shell='layout'><slot /></div>" } },
};

const NOT_FOUND = {
    status: 404,
    message: "Page not found",
    stack: "Error: Page not found\n    at render",
};

const SERVER = {
    status: 503,
    message: "Upstream unavailable",
    stack: "Error: Upstream unavailable\n    at fetch",
};

const mountError = (error: Record<string, unknown>) =>
    mountSuspended(ErrorPage, { props: { error: error as never }, global });

beforeEach(() => {
    vi.clearAllMocks();
});

describe("error page", () => {
    it("shows the not-found design inside the shell, linking home, for a 404", async () => {
        const wrapper = await mountError(NOT_FOUND);

        expect(wrapper.find("[data-shell='layout'] [data-error='not-found']").exists()).toBe(true);
        expect(wrapper.find("[data-error='not-found'] h1").text()).not.toBe("");
        expect(wrapper.find("[data-error='not-found'] a").attributes("href")).toBe("/");
    });

    it.each([500, 502, 503])(
        "shows the server design for a %i, never the not-found copy",
        async (status) => {
            const notFoundTitle = (await mountError(NOT_FOUND)).find("h1").text();
            const wrapper = await mountError({ ...SERVER, status });

            expect(wrapper.find("[data-error='server']").exists()).toBe(true);
            expect(wrapper.text()).toContain(`t(error.kicker, {"status":${status}})`);
            expect(wrapper.text()).not.toContain(notFoundTitle);
        },
    );

    it("retries every time it is clicked, not once per ten seconds as a bare reloadNuxtApp would", async () => {
        const wrapper = await mountError(SERVER);

        await wrapper.find("[data-error='server'] button").trigger("click");

        expect(head.reloadNuxtApp).toHaveBeenCalledExactlyOnceWith({ force: true });
    });

    it("heads the page from the status it shows, through the baseline's error head", async () => {
        await mountError(NOT_FOUND);

        const [status] = head.useErrorHead.mock.calls[0] as [() => number];

        expect(status()).toBe(404);
    });

    it.each([NOT_FOUND, SERVER])(
        "never shows a reader the upstream message or the stack ($status)",
        async (error) => {
            const wrapper = await mountError(error);

            expect(wrapper.text()).not.toContain(error.message);
            expect(wrapper.text()).not.toContain("at ");
        },
    );
});
