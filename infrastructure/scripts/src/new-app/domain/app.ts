import { ExpectedError } from "../../shared/errors.ts";

export const KINDS = ["site", "static", "tool"] as const;

export type Kind = (typeof KINDS)[number];

export interface AppSpec {
    name: string;
    kind: Kind;
    description: string;
    /** The site's public name; site and static only. */
    title?: string;
    /** The production origin; site and static only. */
    url?: string;
}

type Joinery = Record<string, true | readonly string[] | Record<string, unknown>>;

// The intersections of what huella and alba (site) and portfolio and developer-portal (static) turn on
const JOINERY = {
    site: {
        env: [],
        seo: { aiCrawlers: "block", sitemap: true },
        errorHead: true,
        performance: true,
        security: true,
        serverErrors: true,
    },
    static: {
        seo: { sitemap: true },
        head: true,
        errorHead: true,
        performance: true,
    },
    tool: undefined,
} as const satisfies Record<Kind, Joinery | undefined>;

const NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

const usage = (problem: string): ExpectedError =>
    new ExpectedError(
        `${problem}\nUsage: pnpm new:app <name> --kind=${KINDS.join("|")} --description="…" [--title="…" --url=https://…]`,
    );

const isKind = (value: string | undefined): value is Kind =>
    (KINDS as readonly string[]).includes(value ?? "");

const isOrigin = (value: string): boolean => {
    try {
        const { protocol, origin } = new URL(value);
        return protocol === "https:" && origin === value;
    } catch {
        return false;
    }
};

/** Validates the raw arguments; a site or static app also needs its public name and origin. */
export const appSpec = (raw: Partial<Record<keyof AppSpec, string>>): AppSpec => {
    const { name, kind, description, title, url } = raw;

    if (name === undefined || !NAME.test(name)) throw usage("The name must be kebab-case.");
    if (!isKind(kind)) throw usage(`--kind must be one of ${KINDS.join(", ")}.`);
    if (!description) throw usage("--description is the line the root README's layout shows.");
    if (kind === "tool") return { name, kind, description };

    if (!title) throw usage(`A ${kind} app needs --title, the site's public name.`);
    if (url === undefined || !isOrigin(url)) {
        throw usage(`A ${kind} app needs --url, its https origin with no path.`);
    }

    return { name, kind, description, title, url };
};

export const scopeOf = ({ name, kind }: AppSpec): string =>
    kind === "tool" ? "scope:internal" : `scope:${name}`;

const literal = (value: unknown): string => {
    if (typeof value === "string") return JSON.stringify(value);
    if (typeof value !== "object" || value === null) return String(value);
    if (Array.isArray(value)) return `[${value.map(literal).join(", ")}]`;

    const entries = Object.entries(value).map(([key, nested]) => `${key}: ${literal(nested)}`);
    return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
};

const json = (value: unknown, indent: number): string => `${JSON.stringify(value, null, indent)}\n`;

const usesBaseline = (spec: AppSpec): boolean => JOINERY[spec.kind] !== undefined;

const packageJson = (spec: AppSpec): string => {
    const siteEnv = usesBaseline(spec) ? [{ env: "NUXT_SITE_ENV" }] : [];

    return json(
        {
            name: `@joinery/${spec.name}`,
            description: spec.description,
            private: true,
            type: "module",
            scripts: {
                build: "nx nuxt:build",
                dev: "nx serve",
                preview: "nuxt preview",
                lint: "nx eslint:lint",
                typecheck: "nuxt typecheck",
                test: "vitest . --watch=false",
                "test:dev": "vitest .",
                "test:coverage": "vitest . --watch=false --coverage",
            },
            nx: {
                tags: ["type:app", scopeOf(spec)],
                targets: {
                    build: { inputs: ["production", "^production", ...siteEnv] },
                    "nuxt:build": {
                        inputs: [
                            "production",
                            "^production",
                            { externalDependencies: ["nuxt"] },
                            ...siteEnv,
                        ],
                    },
                },
            },
            dependencies: {
                ...(usesBaseline(spec)
                    ? { "@joinery/nuxt": "workspace:*", "@nuxtjs/i18n": "catalog:" }
                    : {}),
                nuxt: "catalog:",
            },
            devDependencies: {
                "@joinery/configs": "workspace:*",
                "@nuxt/test-utils": "catalog:",
                "@types/node": "catalog:",
                "@vitest/coverage-v8": "catalog:",
                "@vue/test-utils": "catalog:",
                eslint: "catalog:",
                "happy-dom": "catalog:",
                typescript: "catalog:",
                vitest: "catalog:",
                vue: "catalog:",
                "vue-router": "catalog:",
                "vue-tsc": "catalog:",
            },
        },
        2,
    );
};

const toolConfig = (spec: AppSpec): string => `export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    devtools: false,

    // \`@nuxt/schema\` 4.6 resolves an unset host to \`{}\`, which \`nuxt dev\` then crashes on
    devServer: { host: "localhost" },

    typescript: {
        typeCheck: "build",
    },

    app: {
        head: {
            title: ${JSON.stringify(spec.description)},
        },
    },
});
`;

const siteConfig = (spec: AppSpec, joinery: Joinery): string => {
    const keys = Object.entries(joinery)
        .map(([key, value]) => `        ${key}: ${literal(value)},`)
        .join("\n");
    const env =
        spec.kind === "site"
            ? `
    // \`NUXT_SITE_ENV\` overrides \`env\`, and anything but \`production\` is served \`noindex\``
            : "";

    return `// \`@nuxtjs/i18n\` imports this too, and loading both at once trips a Node ESM-loader assert
await import("vue-router/unplugin");

export default defineNuxtConfig({
    compatibilityDate: "2025-01-15",

    modules: ["@nuxtjs/i18n", "@joinery/nuxt"],

    joinery: {
${keys}
    },

    devtools: false,

    // \`@nuxt/schema\` 4.6 resolves an unset host to \`{}\`, which \`nuxt dev\` then crashes on
    devServer: { host: "localhost" },

    typescript: {
        typeCheck: "build",
    },
${env}
    site: {
        url: ${JSON.stringify(spec.url)},
        name: ${JSON.stringify(spec.title)},${spec.kind === "site" ? '\n        env: "preview",' : ""}
    },

    i18n: {
        locales: [{ code: "en", language: "en", file: "en.json" }],
        defaultLocale: "en",
        strategy: "no_prefix",
        detectBrowserLanguage: false,
    },
});
`;
};

const ERROR_PAGE = `<template>
    <NuxtLayout>
        <main :data-error="isNotFound ? 'not-found' : 'server'">
            <h1>{{ error.status }}</h1>
            <p>{{ $t(isNotFound ? "error.notFound" : "error.server") }}</p>
            <NuxtLink to="/">{{ $t("error.home") }}</NuxtLink>
        </main>
    </NuxtLayout>
</template>

<script lang="ts" setup>
import type { NuxtError } from "#app";

interface Props {
    error: NuxtError;
}

const { error } = defineProps<Props>();

const isNotFound = computed(() => error.status === 404);

useErrorHead(() => error.status);
</script>
`;

const ERROR_SPEC = `import { mockNuxtImport, mountSuspended } from "@nuxt/test-utils/runtime";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "./error.vue";

const { useErrorHead } = vi.hoisted(() => ({ useErrorHead: vi.fn() }));

mockNuxtImport("useErrorHead", () => useErrorHead);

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
});
`;

const APP_SHELL = `<template>
    <NuxtLayout>
        <NuxtPage />
    </NuxtLayout>
</template>
`;

const APP_SPEC = `import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import App from "./app.vue";

const global = {
    stubs: {
        NuxtLayout: { template: "<div data-shell='layout'><slot /></div>" },
        NuxtPage: { template: "<div data-shell='page' />" },
    },
};

describe("app shell", () => {
    it("renders every page inside the layout, so none ships without the document head", () => {
        const wrapper = mount(App, { global });

        expect(wrapper.find("[data-shell='layout'] [data-shell='page']").exists()).toBe(true);
    });
});
`;

const TSCONFIG = `{
    // https://nuxt.com/docs/guide/concepts/typescript
    "files": [],
    "references": [
        { "path": "./.nuxt/tsconfig.app.json" },
        { "path": "./.nuxt/tsconfig.server.json" },
        { "path": "./.nuxt/tsconfig.shared.json" },
        { "path": "./.nuxt/tsconfig.node.json" }
    ]
}
`;

const ESLINT = `import { eslint } from "@joinery/configs";

export default eslint.createNuxtConfig();
`;

const VITEST = `import { vitest } from "@joinery/configs";

export default vitest.createNuxtConfig({ root: import.meta.dirname });
`;

const ENV_EXAMPLE = `# DEPLOY — \`production\` on the production deploy, \`preview\` on every other deploy, unset elsewhere
NUXT_SITE_ENV=
`;

const readme = (spec: AppSpec, joinery: Joinery | undefined): string => {
    const baseline =
        joinery === undefined
            ? ""
            : `
## Baseline

[\`nuxt.config.ts\`](./nuxt.config.ts) turns on the
[\`@joinery/nuxt\`](../../packages/nuxt/README.md) features every ${spec.kind} app
starts with: ${Object.keys(joinery)
                  .map((key) => `\`${key}\``)
                  .join(", ")}. A variable a feature can't work without goes under
\`joinery.env\`, which fails a production build naming it.

## Environment

| Variable | What it is |
| --- | --- |
| \`NUXT_SITE_ENV\` | \`production\` on the production deploy and \`preview\` on every other deploy, unset in dev and CI |
`;

    return `# 📦 @joinery/${spec.name}

${spec.description.charAt(0).toUpperCase()}${spec.description.slice(1)}.

## Development

| Command | What it does |
| --- | --- |
| \`pnpm dev\` | Dev server |
| \`pnpm build\` | Production build into \`.output/\`. Also typechecks |
| \`pnpm preview\` | Preview the production build |
| \`pnpm test\` | Vitest. \`pnpm test:coverage\` adds coverage |
${baseline}`;
};

/** Every file of a new app, keyed by its path relative to the app's folder. */
export const appFiles = (spec: AppSpec): Record<string, string> => {
    const joinery = JOINERY[spec.kind];
    const shared = {
        "package.json": packageJson(spec),
        "tsconfig.json": TSCONFIG,
        "eslint.config.ts": ESLINT,
        "vitest.config.ts": VITEST,
        "README.md": readme(spec, joinery),
        "app/app.vue": APP_SHELL,
        "app/app.spec.ts": APP_SPEC,
    };

    if (joinery === undefined) {
        return {
            ...shared,
            "nuxt.config.ts": toolConfig(spec),
            // A literal in script, so no `<` or `{{` in the description is ever read as template
            "app/pages/index.vue": `<template>\n    <h1>{{ title }}</h1>\n</template>\n\n<script setup lang="ts">\nconst title = ${JSON.stringify(spec.description).replaceAll("<", "\\u003c")};\n</script>\n`,
        };
    }

    return {
        ...shared,
        "nuxt.config.ts": siteConfig(spec, joinery),
        ".env.example": ENV_EXAMPLE,
        "app/error.vue": ERROR_PAGE,
        "app/error.spec.ts": ERROR_SPEC,
        "app/pages/index.vue": `<template>\n    <h1>{{ $t("home.title") }}</h1>\n</template>\n`,
        "i18n/locales/en.json": json(
            {
                home: { title: spec.title },
                error: {
                    head: `{status} · ${spec.title ?? ""}`,
                    notFound: "This page doesn't exist.",
                    server: "Something went wrong.",
                    home: "Go back home",
                },
            },
            4,
        ),
    };
};

const MAX_COLUMNS = 100;

const scopeEntry = (scope: string): string => {
    const tags = `["${scope}", "scope:shared"]`;
    const oneLine = `                        onlyDependOnLibsWithTags: ${tags},`;
    const allowed =
        oneLine.length <= MAX_COLUMNS
            ? oneLine
            : `                        onlyDependOnLibsWithTags: [
                            "${scope}",
                            "scope:shared",
                        ],`;

    return `                    {
                        sourceTag: "${scope}",
${allowed}
                    },
`;
};

const INTERNAL = /^ {20}\{\n {24}sourceTag: "scope:internal",/m;

/** \`boundaries.ts\` with the scope's own row ahead of \`scope:internal\`; unchanged if it has one. */
export const withScope = (boundaries: string, scope: string): string => {
    if (boundaries.includes(`sourceTag: "${scope}"`)) return boundaries;

    const anchor = INTERNAL.exec(boundaries);
    if (!anchor)
        throw new ExpectedError(`boundaries.ts has no scope:internal row to add ${scope} before.`);

    return `${boundaries.slice(0, anchor.index)}${scopeEntry(scope)}${boundaries.slice(anchor.index)}`;
};
