import { describe, expect, it } from "vitest";
import { appFiles, appSpec, KINDS, scopeOf, withScope, type AppSpec, type Kind } from "./app.ts";

const SPECS = {
    site: {
        name: "acme",
        kind: "site",
        description: "Acme, a site",
        title: "Acme",
        url: "https://acme.example",
    },
    static: {
        name: "acme-docs",
        kind: "static",
        description: "Acme's docs",
        title: "Acme docs",
        url: "https://docs.acme.example",
    },
    tool: { name: "acme-admin", kind: "tool", description: "an internal tool" },
} as const satisfies Record<Kind, AppSpec>;

const BOUNDARIES = `const boundaries = {
                depConstraints: [
                    { sourceTag: "scope:shared", onlyDependOnLibsWithTags: ["scope:shared"] },
                    {
                        sourceTag: "scope:internal",
                        onlyDependOnLibsWithTags: ["scope:internal", "scope:shared"],
                    },
                ],
};
`;

const manifestOf = (spec: AppSpec) =>
    JSON.parse(appFiles(spec)["package.json"] ?? "{}") as {
        nx: { tags: string[] };
        dependencies: Record<string, string>;
    };

const joineryKeysOf = (spec: AppSpec): string[] => {
    const block = /joinery: \{\n([\s\S]*?)\n {4}\},/.exec(appFiles(spec)["nuxt.config.ts"] ?? "");

    return [...(block?.[1] ?? "").matchAll(/^ {8}(\w+):/gm)].map(([, key]) => key ?? "");
};

describe("appSpec", () => {
    it.each([
        ["a name that isn't kebab-case", { ...SPECS.site, name: "Acme_Site" }],
        ["an unknown kind", { ...SPECS.site, kind: "blog" }],
        ["a site without its public name", { ...SPECS.site, title: undefined }],
        ["an origin with a path", { ...SPECS.site, url: "https://acme.example/en" }],
        ["a plain-http origin", { ...SPECS.static, url: "http://acme.example" }],
    ])("rejects %s before writing anything", (_, raw) => {
        expect(() => appSpec(raw)).toThrow("Usage: pnpm new:app");
    });

    it("needs no name or origin for a tool, which is never indexed", () => {
        expect(appSpec(SPECS.tool)).toEqual(SPECS.tool);
    });
});

describe("appFiles", () => {
    it.each(["site", "static"] as const)(
        "pairs a %s app's error page with a spec, so a new app clears the coverage threshold in CI",
        (kind) => {
            const files = appFiles(SPECS[kind]);

            expect(files).toHaveProperty("app/error.vue");
            expect(files["app/error.spec.ts"]).toContain('from "./error.vue"');
        },
    );

    it("gives a tool no baseline at all, so nothing it doesn't use is switched on", () => {
        const files = appFiles(SPECS.tool);

        expect(files["nuxt.config.ts"]).not.toContain("joinery");
        expect(manifestOf(SPECS.tool).dependencies).not.toHaveProperty("@joinery/nuxt");
    });

    it("keeps a tool's description out of its page template, where `<` or `{{` would be read as markup", () => {
        const page = appFiles({ ...SPECS.tool, description: "a {{ x }} </script> tool" })[
            "app/pages/index.vue"
        ];

        expect(page).toContain("<h1>{{ title }}</h1>");
        expect(page).not.toContain("</script> tool");
        expect(page).not.toContain("<h1>a {{ x }}");
    });

    it.each(["site", "static"] as const)(
        "gives a %s app the baseline and the i18n it reads, listed before it",
        (kind) => {
            const config = appFiles(SPECS[kind])["nuxt.config.ts"];

            expect(config).toContain('modules: ["@nuxtjs/i18n", "@joinery/nuxt"]');
            expect(Object.keys(manifestOf(SPECS[kind]).dependencies)).toEqual(
                expect.arrayContaining(["@joinery/nuxt", "@nuxtjs/i18n"]),
            );
        },
    );

    // The invariants check fails a feature only one app turns on, so a kind's block may only hold
    // what at least two existing apps of that kind already run
    it.each([
        ["site", ["env", "seo", "errorHead", "performance", "security", "serverErrors"]],
        ["static", ["seo", "head", "errorHead", "performance"]],
    ] as const)("turns on the %s kind's features and no others", (kind, keys) => {
        expect(joineryKeysOf(SPECS[kind])).toEqual(keys);
    });

    it("writes a site's env list as the array the env feature reads", () => {
        expect(appFiles(SPECS.site)["nuxt.config.ts"]).toContain("env: [],");
    });

    it("titles the error page through the locale file, since errorHead reads error.head", () => {
        const locale = JSON.parse(appFiles(SPECS.site)["i18n/locales/en.json"] ?? "{}") as {
            error: { head: string };
        };

        expect(locale.error.head).toContain("{status}");
    });

    it.each(KINDS)("leaves no unrendered placeholder in a %s app's files", (kind) => {
        const text = Object.values(appFiles(SPECS[kind])).join("\n");

        expect(text).not.toMatch(/\$\{|undefined/);
    });
});

describe("scopeOf", () => {
    it("tags a tool scope:internal, like wp-editor, and every other app its own scope", () => {
        expect(KINDS.map((kind) => scopeOf(SPECS[kind]))).toEqual([
            "scope:acme",
            "scope:acme-docs",
            "scope:internal",
        ]);
    });
});

describe("withScope", () => {
    it("adds the app's scope row, bound to itself and shared, ahead of scope:internal", () => {
        const updated = withScope(BOUNDARIES, "scope:acme");

        expect(updated.indexOf('sourceTag: "scope:acme"')).toBeLessThan(
            updated.indexOf('sourceTag: "scope:internal"'),
        );
        expect(updated).toContain('onlyDependOnLibsWithTags: ["scope:acme", "scope:shared"],');
    });

    it("wraps a row that would pass 100 columns, the way Prettier would", () => {
        const scope = "scope:a-very-long-application-name-for-a-client";
        const lines = withScope(BOUNDARIES, scope).split("\n");

        expect(Math.max(...lines.map((line) => line.length))).toBeLessThanOrEqual(100);
        expect(lines).toContain(`                            "${scope}",`);
    });

    it("leaves a scope that already has its row alone, so scope:internal isn't added twice", () => {
        expect(withScope(BOUNDARIES, "scope:internal")).toBe(BOUNDARIES);
    });
});
