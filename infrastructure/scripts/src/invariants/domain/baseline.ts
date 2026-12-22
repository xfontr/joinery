import { posix } from "node:path";
import ts from "typescript";
import type { Finding } from "./findings.ts";
import type { NuxtSources } from "./sides.ts";

export const BASELINE = "@joinery/nuxt";

const BASELINE_ROOT = "packages/nuxt";

const FEATURES = "src/features/";

const RENDERING_DIRS = new Set(["app", "components", "composables", "utils"]);

// A feature's e2e builds this app around it, and nothing in it ships to a site
const FIXTURE_DIR = "fixture";

const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "peerDependencies"] as const;

const CONFIG = /^(?:layers\/[^/]+\/)?nuxt\.config\.ts$/;

const propertyName = (name: ts.PropertyName): string | undefined =>
    ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : undefined;

/** The keys a `nuxt.config.ts` turns on under `joinery:`; a key set to `false` is off. */
export const joineryKeys = (text: string): string[] => {
    const source = ts.createSourceFile("nuxt.config.ts", text, ts.ScriptTarget.Latest);
    const keys: string[] = [];

    const visit = (node: ts.Node): void => {
        if (
            ts.isPropertyAssignment(node) &&
            propertyName(node.name) === "joinery" &&
            ts.isObjectLiteralExpression(node.initializer)
        ) {
            for (const property of node.initializer.properties) {
                if (!ts.isPropertyAssignment(property)) continue;
                if (property.initializer.kind === ts.SyntaxKind.FalseKeyword) continue;

                const key = propertyName(property.name);
                if (key !== undefined) keys.push(key);
            }

            return;
        }

        ts.forEachChild(node, visit);
    };

    visit(source);

    return keys;
};

/** Each feature folder's name, read off package-relative paths such as `src/features/seo/module.ts`. */
const featuresIn = (files: string[]): string[] => [
    ...new Set(
        files
            .filter((file) => file.startsWith(FEATURES))
            .map((file) => file.slice(FEATURES.length).split("/")[0] ?? "")
            .filter((feature) => feature.length > 0),
    ),
];

/** A feature fewer than two apps turn on, counting a layer's config as its app's. */
export const lonelyFeatures = (files: string[], apps: NuxtSources[]): Finding[] => {
    const consumers = new Map<string, string[]>();

    for (const { app, files: sources } of apps) {
        const keys = new Set(
            sources
                .filter(({ path }) => CONFIG.test(path))
                .flatMap(({ text }) => joineryKeys(text)),
        );

        for (const key of keys) consumers.set(key, [...(consumers.get(key) ?? []), app]);
    }

    const lonely = featuresIn(files).filter((feature) => (consumers.get(feature) ?? []).length < 2);

    return lonely.map((feature) => {
        const [user] = consumers.get(feature) ?? [];
        const where = user === undefined ? "no app" : "only ".concat(user);

        return {
            id: "baseline-lonely-feature",
            title: `A ${BASELINE} feature has fewer than two apps`,
            detail: `joinery.${feature} is on in ${where}. A feature lands with its second app and moves back into the app when it drops to one.`,
            evidence: [`${BASELINE_ROOT}/${FEATURES}${feature}`],
        };
    });
};

const shapeProblem = (file: string): string | undefined => {
    const segments = posix.dirname(file).split("/");
    if (segments.includes(FIXTURE_DIR)) return undefined;

    if (file.endsWith(".vue")) return "is a .vue file";

    const directory = segments.find((segment) => RENDERING_DIRS.has(segment));

    return directory === undefined ? undefined : `sits under a ${directory}/ directory`;
};

const missingIn = (files: string[], feature: string): string[] => {
    const folder = `${FEATURES}${feature}/`;
    const inside = files.filter((file) => file.startsWith(folder));

    return [
        ...(inside.includes(`${folder}module.ts`) ? [] : ["module.ts"]),
        ...(inside.some((file) => file.endsWith(".spec.ts")) ? [] : ["a spec"]),
    ];
};

/** A file that renders, or a feature folder without its `module.ts` and a spec. */
export const baselineShape = (files: string[]): Finding[] => {
    const finding = (detail: string, path: string): Finding => ({
        id: "baseline-shape",
        title: `${BASELINE} holds something other than build, serve and index features`,
        detail,
        evidence: [`${BASELINE_ROOT}/${path}`],
    });

    const strays = files
        .map((file) => ({ file, problem: shapeProblem(file) }))
        .filter(({ problem }) => problem !== undefined)
        .map(({ file, problem }) =>
            finding(`${file} ${problem}; what renders belongs in its own package.`, file),
        );

    const incomplete = featuresIn(files)
        .map((feature) => ({
            folder: `${FEATURES}${feature}/`,
            missing: missingIn(files, feature),
        }))
        .filter(({ missing }) => missing.length > 0)
        .map(({ folder, missing }) => finding(`${folder} lacks ${missing.join(" and ")}.`, folder));

    return [...strays, ...incomplete];
};

const baselineFields = (manifest: unknown): string[] =>
    DEPENDENCY_FIELDS.filter((field) => {
        const dependencies = (manifest as Record<string, unknown> | undefined)?.[field];

        return typeof dependencies === "object" && dependencies !== null
            ? BASELINE in dependencies
            : false;
    });

/** A manifest outside `apps/` that depends on the baseline, which only an app may install. */
export const baselineDependents = (manifests: { path: string; manifest: unknown }[]): Finding[] => {
    const packages = manifests.filter(({ path }) => !path.startsWith("apps/"));

    const dependents = packages
        .map(({ path, manifest }) => ({ path, fields: baselineFields(manifest) }))
        .filter(({ fields }) => fields.length > 0);

    return dependents.map(({ path, fields }) => ({
        id: "baseline-dependent",
        title: `Only an app may depend on ${BASELINE}`,
        detail: `${path} lists it in ${fields.join(" and ")}. A package that needs one of its features takes the feature's own dependency instead.`,
        evidence: [path],
    }));
};

/** An app with a `deploy-<app>.yml` whose `nuxt.config.ts` doesn't load the baseline, which holds the favicon check. */
export const deployedWithoutBaseline = (workflows: string[], apps: NuxtSources[]): Finding[] =>
    apps.flatMap(({ app, files }) => {
        const workflow = `deploy-${posix.basename(app)}.yml`;
        if (!workflows.includes(workflow)) return [];

        const config = files.find(({ path }) => path === "nuxt.config.ts");
        if (config?.text.includes(`"${BASELINE}"`)) return [];

        return [
            {
                id: "baseline-not-deployed",
                title: `A deployed app doesn't load ${BASELINE}`,
                detail: `${app} deploys through .github/workflows/${workflow} but its nuxt.config.ts doesn't list "${BASELINE}" in modules, so nothing stops a production build without a favicon.`,
                evidence: [`${app}/nuxt.config.ts`],
            },
        ];
    });
