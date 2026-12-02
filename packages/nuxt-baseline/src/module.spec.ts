import type { ModuleDependencies, Nuxt } from "@nuxt/schema";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { BaselineOptions } from "./module";

const features = vi.hoisted(() => ({
    env: { setup: vi.fn() },
    seo: { setup: vi.fn(), dependencies: vi.fn(() => ({ "/robots": {} })) },
    security: { setup: vi.fn() },
}));

vi.mock("@nuxt/kit", () => ({
    defineNuxtModule: (definition: unknown) => definition,
    createResolver: () => ({ resolve: (path: string) => path }),
}));
vi.mock("#features/env/module", () => ({ default: features.env }));
vi.mock("#features/seo/module", () => ({ default: features.seo }));
vi.mock("#features/security/module", () => ({ default: features.security }));

const { setup, moduleDependencies } = (await import("./module")).default as unknown as {
    setup: (options: BaselineOptions, nuxt: Nuxt) => Promise<void>;
    moduleDependencies: (nuxt: Nuxt) => ModuleDependencies;
};

const NUXT = { options: {} } as Nuxt;

const withConfig = (joinery: BaselineOptions) => ({ options: { joinery } }) as unknown as Nuxt;

beforeEach(() => {
    vi.clearAllMocks();
});

describe("the baseline module", () => {
    it("sets up only the features the app turned on", async () => {
        await setup({ env: { forms: ["KEY"] }, security: false }, NUXT);

        expect(features.env.setup).toHaveBeenCalledExactlyOnceWith({ forms: ["KEY"] }, NUXT);
        expect(features.security.setup).not.toHaveBeenCalled();
        expect(features.seo.setup).not.toHaveBeenCalled();
    });

    it("hands a feature turned on with `true` an empty options object", async () => {
        await setup({ security: true }, NUXT);

        expect(features.security.setup).toHaveBeenCalledWith({}, NUXT);
    });

    it("installs a feature's modules only when the app turned that feature on", () => {
        expect(moduleDependencies(withConfig({ env: {} }))).toEqual({});
        expect(moduleDependencies(withConfig({ seo: { sitemap: true } }))).toEqual({
            "/robots": {},
        });
        expect(features.seo.dependencies).toHaveBeenCalledWith({ sitemap: true });
    });

    it("installs nothing for an app with no `joinery` key", () => {
        expect(moduleDependencies(NUXT)).toEqual({});
    });
});
