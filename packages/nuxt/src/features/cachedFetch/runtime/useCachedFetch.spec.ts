import { describe, expect, it, vi } from "vitest";

interface Factory {
    getCachedData: (key: string, nuxtApp: object, context: { cause: string }) => unknown;
    addons: { setup: (options: Record<string, unknown>) => void }[];
}

// This package maps `#app/composables/fetch` to `nuxt/app` too, so one mock serves both imports
vi.mock("#app", () => ({
    defineUseFetchAddon: (addon: unknown) => addon,
    createUseFetch: (options: unknown) => options,
}));

const { getCachedData, addons } = (await import("./useCachedFetch"))
    .useCachedFetch as unknown as Factory;

const NUXT_APP = {
    payload: { data: { home: "from the payload" } },
    static: { data: { home: "from static", authors: "prerendered" } },
};

const readFor = (cause: string, key = "home") => getCachedData(key, NUXT_APP, { cause });

const optionsAfterAddons = (options: Record<string, unknown>) => {
    for (const addon of addons) addon.setup(options);

    return options;
};

describe("useCachedFetch", () => {
    it("reuses a response on a later mount instead of fetching it again", () => {
        expect(readFor("initial")).toBe("from the payload");
        expect(readFor("watch")).toBe("from the payload");
    });

    it("reads a prerendered page's data when the payload has none", () => {
        expect(readFor("initial", "authors")).toBe("prerendered");
    });

    it.each(["refresh:manual", "refresh:hook"])("fetches again on %s", (cause) => {
        expect(readFor(cause)).toBeUndefined();
    });

    it("fetches on every mount when a call passes `cached: false`", () => {
        expect(optionsAfterAddons({ getCachedData, cached: false })).toEqual({
            getCachedData: undefined,
        });
    });

    it("keeps the cache and drops `cached` before it reaches useFetch", () => {
        expect(optionsAfterAddons({ getCachedData, cached: true })).toEqual({ getCachedData });
    });
});
