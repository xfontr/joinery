import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Nuxt } from "@nuxt/schema";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import favicon from "./favicon";

let rootDir: string;

const install = (options: Record<string, unknown> = {}) =>
    favicon.setup({}, {
        options: { dev: false, _layers: [{ config: { rootDir } }], ...options },
    } as unknown as Nuxt);

const addToPublic = async (file: string) => {
    await mkdir(join(rootDir, "public"), { recursive: true });
    await writeFile(join(rootDir, "public", file), "");
};

beforeEach(async () => {
    rootDir = await mkdtemp(join(tmpdir(), "favicon-"));
    vi.stubEnv("NUXT_SITE_ENV", "production");
});

afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(rootDir, { recursive: true, force: true });
});

describe("the favicon check", () => {
    it("fails a production build with no favicon in public/", () => {
        expect(() => install()).toThrow("A production build needs a favicon");
    });

    it.each(["favicon.ico", "favicon.svg"])(
        "lets a production build with %s through",
        async (file) => {
            await addToPublic(file);

            expect(() => install()).not.toThrow();
        },
    );

    it("finds a favicon a layer ships in its own public/", async () => {
        const layerDir = await mkdtemp(join(tmpdir(), "favicon-layer-"));
        await mkdir(join(layerDir, "public"));
        await writeFile(join(layerDir, "public", "favicon.ico"), "");

        expect(() =>
            install({ _layers: [{ config: { rootDir } }, { config: { rootDir: layerDir } }] }),
        ).not.toThrow();

        await rm(layerDir, { recursive: true, force: true });
    });

    it("reads the app's own public dir when it is renamed", async () => {
        await mkdir(join(rootDir, "static"));
        await writeFile(join(rootDir, "static", "favicon.svg"), "");

        expect(() =>
            install({ _layers: [{ config: { rootDir, dir: { public: "static" } } }] }),
        ).not.toThrow();
    });

    it.each(["preview", ""])(
        "never fails a %j build, so CI and previews build without one",
        (siteEnv) => {
            vi.stubEnv("NUXT_SITE_ENV", siteEnv);

            expect(() => install()).not.toThrow();
        },
    );

    it.each([{ dev: true }, { _prepare: true }, { test: true }])("stays out of %o", (options) => {
        expect(() => install(options)).not.toThrow();
    });
});
