import type { Nuxt } from "@nuxt/schema";
import { describe, expect, it } from "vitest";
import performance from "./module";

interface Chunk {
    resourceType: string;
    prefetch: boolean;
    preload: boolean;
}

const build = (mode: { dev?: boolean; test?: boolean } = {}) => {
    const hooks: Record<string, (manifest: Record<string, Chunk>) => void> = {};

    const nuxt = {
        options: {
            ...mode,
            features: { inlineStyles: false },
            experimental: { defaults: { nuxtLink: { prefetchOn: { visibility: true } } } },
        },
        hook: (name: string, fn: (manifest: Record<string, Chunk>) => void) => (hooks[name] = fn),
    } as unknown as Nuxt;

    performance.setup({}, nuxt);

    const manifest = {
        "entry.js": { resourceType: "script", prefetch: true, preload: true },
        "entry.css": { resourceType: "style", prefetch: true, preload: true },
    };

    hooks["build:manifest"]?.(manifest);

    return { nuxt, manifest };
};

describe("the performance feature", () => {
    it("stops a production build preloading scripts and prefetching anything", () => {
        expect(build().manifest).toEqual({
            "entry.js": { resourceType: "script", prefetch: false, preload: false },
            "entry.css": { resourceType: "style", prefetch: false, preload: true },
        });
    });

    it.each([{ dev: true }, { test: true }])("leaves the manifest alone under %o", (mode) => {
        expect(build(mode).manifest["entry.js"]).toMatchObject({ prefetch: true, preload: true });
    });

    it("prefetches a link on interaction, never on sight", () => {
        expect(build().nuxt.options.experimental.defaults.nuxtLink.prefetchOn).toEqual({
            visibility: false,
            interaction: true,
        });
    });
});
