import { describe, expect, it } from "vitest";
import {
    BASELINE,
    baselineDependents,
    baselineShape,
    deployedWithoutBaseline,
    joineryKeys,
    lonelyFeatures,
} from "./baseline.ts";
import type { NuxtSources } from "./sides.ts";

const FEATURE_FILES = [
    "src/features/seo/module.ts",
    "src/features/seo/module.spec.ts",
    "src/features/hydration/module.ts",
    "src/features/hydration/runtime/replayClick.client.spec.ts",
];

const app = (name: string, files: Record<string, string>): NuxtSources => ({
    app: `apps/${name}`,
    files: Object.entries(files).map(([path, text]) => ({ path, text })),
});

const config = (joinery: string): string =>
    `export default defineNuxtConfig({\n    modules: ["${BASELINE}"],\n    joinery: ${joinery},\n});\n`;

const lonely = (apps: NuxtSources[]): string[] =>
    lonelyFeatures(FEATURE_FILES, apps).map(({ evidence }) => evidence[0] ?? "");

describe("joineryKeys", () => {
    it("reads quoted and bare keys but drops one switched off with false", () => {
        expect(joineryKeys(config(`{ seo: {}, "head": true, hydration: false }`))).toEqual([
            "seo",
            "head",
        ]);
    });

    it("ignores a key of the same name nested inside another feature's options", () => {
        expect(joineryKeys(config(`{ env: ["NUXT_SEO_KEY"] }`))).toEqual(["env"]);
    });
});

describe("lonelyFeatures", () => {
    it("passes a feature two apps turn on", () => {
        const apps = ["alba", "huella"].map((name) =>
            app(name, { "nuxt.config.ts": config("{ seo: {}, hydration: true }") }),
        );

        expect(lonely(apps)).toEqual([]);
    });

    it("counts an app once however many of its layers turn the feature on", () => {
        const apps = [
            app("huella", {
                "nuxt.config.ts": config("{ seo: {}, hydration: true }"),
                "layers/forms/nuxt.config.ts": config("{ hydration: true }"),
            }),
            app("alba", { "nuxt.config.ts": config("{ seo: {} }") }),
        ];

        expect(lonely(apps)).toEqual(["packages/nuxt/src/features/hydration"]);
    });

    it("counts a layer's config, so an app turning a feature on only there is a consumer", () => {
        const apps = [
            app("huella", {
                "layers/forms/nuxt.config.ts": config("{ seo: {}, hydration: true }"),
            }),
            app("alba", { "nuxt.config.ts": config("{ seo: {}, hydration: true }") }),
        ];

        expect(lonely(apps)).toEqual([]);
    });

    it("ignores a joinery block outside a nuxt.config, such as one in a spec fixture", () => {
        const apps = ["alba", "huella"].map((name) =>
            app(name, {
                "nuxt.config.ts": config("{ seo: {} }"),
                "modules/fixture.ts": config("{ hydration: true }"),
            }),
        );

        expect(lonely(apps)).toEqual(["packages/nuxt/src/features/hydration"]);
    });
});

describe("baselineShape", () => {
    it("passes feature folders that each hold module.ts and a spec", () => {
        expect(baselineShape(["src/module.ts", ...FEATURE_FILES])).toEqual([]);
    });

    it.each([
        ["a component", "src/features/seo/runtime/OgImage.vue"],
        ["a composable folder", "src/features/seo/composables/useTitle.ts"],
        ["a Nuxt app directory", "src/app/plugins/head.ts"],
    ])("flags %s, since the package never renders", (_, file) => {
        expect(baselineShape([...FEATURE_FILES, file]).map(({ evidence }) => evidence[0])).toEqual([
            `packages/nuxt/${file}`,
        ]);
    });

    it("passes a feature's e2e fixture app, which never ships to a site", () => {
        const fixture = [
            "src/features/hydration/fixture/nuxt.config.ts",
            "src/features/hydration/fixture/app/app.vue",
        ];

        expect(baselineShape([...FEATURE_FILES, ...fixture])).toEqual([]);
    });

    it("flags a feature folder without a spec or without its module.ts", () => {
        const details = baselineShape([
            "src/features/seo/module.ts",
            "src/features/head/runtime/head.spec.ts",
        ]).map(({ detail }) => detail);

        expect(details).toEqual([
            "src/features/seo/ lacks a spec.",
            "src/features/head/ lacks module.ts.",
        ]);
    });
});

describe("baselineDependents", () => {
    const manifest = (field: string) => ({ [field]: { [BASELINE]: "workspace:*" } });

    it("passes an app that depends on it", () => {
        expect(
            baselineDependents([
                { path: "apps/huella-legal/package.json", manifest: manifest("dependencies") },
            ]),
        ).toEqual([]);
    });

    it.each(["dependencies", "devDependencies", "peerDependencies"])(
        "flags a package that lists it in %s, since a modules: string escapes the import boundary",
        (field) => {
            expect(
                baselineDependents([
                    { path: "packages/content/package.json", manifest: manifest(field) },
                ]).map(({ evidence }) => evidence[0]),
            ).toEqual(["packages/content/package.json"]);
        },
    );
});

describe("deployedWithoutBaseline", () => {
    const flagged = (workflows: string[], apps: NuxtSources[]): string[] =>
        deployedWithoutBaseline(workflows, apps).map(({ evidence }) => evidence[0] ?? "");

    it("fails an app with a deploy workflow that doesn't load the baseline", () => {
        const apps = [app("alba", { "nuxt.config.ts": "export default defineNuxtConfig({});\n" })];

        expect(flagged(["deploy-alba.yml"], apps)).toEqual(["apps/alba/nuxt.config.ts"]);
    });

    it("passes a deployed app that loads it", () => {
        const apps = [app("alba", { "nuxt.config.ts": config("{}") })];

        expect(flagged(["deploy-alba.yml"], apps)).toEqual([]);
    });

    it("leaves an app with no deploy workflow alone, since it never reaches production", () => {
        const apps = [
            app("wp-editor", { "nuxt.config.ts": "export default defineNuxtConfig({});\n" }),
        ];

        expect(flagged(["deploy-alba.yml", "ci.yml"], apps)).toEqual([]);
    });
});
