import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Nuxt } from "@nuxt/schema";
import { CACHE_DEFAULTS, type ContentConfig } from "./config";
import { UndefinedVendorError } from "#core/domain/errors";
import type { VendorConfig } from "#core/registry";

const kit = vi.hoisted(() => ({
    addServerImports: vi.fn(),
    warn: vi.fn(),
    resolve: vi.fn((path: string) => `resolved(${path})`),
}));

vi.mock("@nuxt/kit", () => ({
    defineNuxtModule: (definition: unknown) => definition,
    createResolver: () => ({ resolve: kit.resolve }),
    addServerImports: kit.addServerImports,
    useLogger: () => ({ warn: kit.warn }),
}));

const module = await import("./module");
const { vendorEnv } = module;

const { setup, defaults } = module.default as unknown as {
    setup: (options: ContentConfig, nuxt: Nuxt) => void;
    defaults: Partial<ContentConfig>;
};

const vendor: VendorConfig = { name: "wordpress", baseURL: "https://wp.test/" };

const createNuxt = (options: { dev?: boolean } = {}) => ({
    options: { runtimeConfig: {} as Record<string, unknown>, ...options },
});

// Nuxt merges the module's defaults under whatever the app configures before setup runs
const install = (options: Partial<ContentConfig>, nuxt = createNuxt()) => {
    setup({ ...defaults, ...options } as ContentConfig, nuxt as unknown as Nuxt);

    return nuxt;
};

beforeEach(() => {
    vi.clearAllMocks();
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("content nuxt module", () => {
    it("publishes the vendor config where useContent reads it back", () => {
        expect(install({ vendor }).options.runtimeConfig.content).toMatchObject({ vendor });
    });

    it("caches with the default windows when the app configures none", () => {
        expect(install({ vendor }).options.runtimeConfig.content).toMatchObject({
            cache: CACHE_DEFAULTS,
        });
    });

    it("publishes the app's own cache windows where useContent reads them", () => {
        const cache = { list: { maxAge: 300, swr: false }, item: { maxAge: 300, swr: false } };

        expect(install({ vendor, cache }).options.runtimeConfig.content).toMatchObject({ cache });
    });

    it("holds a document for longer than the list it appears in, by default", () => {
        expect(CACHE_DEFAULTS.item.maxAge).toBeGreaterThan(CACHE_DEFAULTS.list.maxAge);
    });

    it("auto-imports useContent into server code, and mounts no route", () => {
        install({ vendor });

        expect(kit.addServerImports).toHaveBeenCalledWith([
            {
                name: "useContent",
                from: "resolved(./runtime/server/utils/useContent)",
            },
        ]);
    });

    describe("when the configured vendor does not exist", () => {
        it.each([
            ["an unregistered name", { name: "contentful", baseURL: "https://wp.test/" }],
            ["no name at all", { baseURL: "https://wp.test/" }],
            ["no vendor at all", undefined],
        ])("fails the build for %s", (_, broken) => {
            const options = { vendor: broken } as unknown as ContentConfig;

            expect(() => install(options)).toThrow(UndefinedVendorError);
            expect(() => install(options)).toThrow(/wordpress/);
            expect(kit.addServerImports).not.toHaveBeenCalled();
        });
    });

    // NUXT_CONTENT_VENDOR_BASE_URL can still replace it at boot, so the values present during the
    // build are not necessarily the deployed ones — the provider is what validates this one
    it("accepts a base URL that is still unset at build time", () => {
        const unset: VendorConfig = { name: "wordpress", baseURL: "" };

        expect(install({ vendor: unset }).options.runtimeConfig.content).toMatchObject({
            vendor: unset,
        });
        expect(kit.addServerImports).toHaveBeenCalledOnce();
    });

    describe("the env vars a vendor leaves to the environment", () => {
        const imagekit = {
            name: "imagekit",
            baseURL: "https://api.imagekit.io/v1",
            options: { privateKey: "" },
        } as VendorConfig;

        it("names one for each field the config sets to empty, as Nuxt maps them", () => {
            expect(vendorEnv({ name: "wordpress", baseURL: "" })).toEqual([
                "NUXT_CONTENT_VENDOR_BASE_URL",
            ]);
            expect(vendorEnv(imagekit)).toEqual(["NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY"]);
        });

        it("fails a production build that leaves one unset", () => {
            vi.stubEnv("NUXT_SITE_ENV", "production");
            vi.stubEnv("NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY", "");

            expect(() => install({ vendor: imagekit })).toThrow(
                /NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY/,
            );
        });

        it("only warns nuxt dev, so the app still starts", () => {
            vi.stubEnv("NUXT_CONTENT_VENDOR_BASE_URL", "");

            install({ vendor: { name: "wordpress", baseURL: "" } }, createNuxt({ dev: true }));

            expect(kit.warn).toHaveBeenCalledWith(
                expect.stringContaining("NUXT_CONTENT_VENDOR_BASE_URL"),
            );
        });

        it("passes once the environment sets it", () => {
            vi.stubEnv("NUXT_SITE_ENV", "production");
            vi.stubEnv("NUXT_CONTENT_VENDOR_OPTIONS_PRIVATE_KEY", "key");

            expect(() => install({ vendor: imagekit })).not.toThrow();
        });
    });
});
