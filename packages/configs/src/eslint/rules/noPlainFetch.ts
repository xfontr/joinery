import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Rule } from "eslint";
import tseslint from "typescript-eslint";

interface Node {
    type: string;
    [field: string]: unknown;
}

const isNode = (value: unknown): value is Node =>
    typeof value === "object" && value !== null && "type" in value;

const keyName = (property: Node): unknown => {
    const key = property.key as Node;

    return key.type === "Identifier" ? key.name : key.value;
};

const propertyOf = (object: Node, name: string): Node | undefined =>
    (object.properties as Node[]).find(
        (property) => property.type === "Property" && keyName(property) === name,
    );

const childrenOf = (node: Node): Node[] =>
    Object.entries(node)
        .filter(([field]) => field !== "parent")
        .flatMap(([, child]): unknown[] => (Array.isArray(child) ? child : [child]))
        .filter(isNode);

/** The `joinery:` object of a `nuxt.config.ts`, wherever the config nests it. */
const findJoinery = (node: Node): Node | undefined => {
    if (node.type === "ObjectExpression") {
        const joinery = propertyOf(node, "joinery")?.value;
        if (isNode(joinery) && joinery.type === "ObjectExpression") return joinery;
    }

    for (const child of childrenOf(node)) {
        const found = findJoinery(child);
        if (found) return found;
    }

    return undefined;
};

const turnsOnCachedFetch = (configPath: string): boolean => {
    if (!existsSync(configPath)) return false;

    const { ast } = tseslint.parser.parseForESLint(readFileSync(configPath, "utf8"));
    const joinery = isNode(ast) ? findJoinery(ast) : undefined;
    const value = joinery && propertyOf(joinery, "cachedFetch")?.value;

    return isNode(value) && !(value.type === "Literal" && value.value === false);
};

const packageRoot = (file: string): string | undefined => {
    for (let dir = dirname(file); dir !== dirname(dir); dir = dirname(dir)) {
        if (existsSync(join(dir, "package.json"))) return dir;
    }

    return undefined;
};

// A layer's own `nuxt.config.ts` has no `joinery:` key, so the app root's config decides.
// ESLint's language server outlives a config edit, so the answer is reread when the file changes.
const ENABLED = new Map<string, { mtimeMs: number | undefined; on: boolean }>();

const isEnabledFor = (file: string): boolean => {
    const root = packageRoot(file);
    if (root === undefined) return false;

    const config = join(root, "nuxt.config.ts");
    const mtimeMs = statSync(config, { throwIfNoEntry: false })?.mtimeMs;
    const cached = ENABLED.get(root);
    if (cached && cached.mtimeMs === mtimeMs) return cached.on;

    const on = turnsOnCachedFetch(config);
    ENABLED.set(root, { mtimeMs, on });

    return on;
};

const noPlainFetch: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        docs: {
            description:
                "Require `useCachedFetch` over `useFetch` and `useLazyFetch` in an app with `joinery.cachedFetch` on.",
        },
        schema: [],
        messages: {
            plainFetch:
                "Call `useCachedFetch` instead. For data that must be fresh on every mount, pass `cached: false`; for a lazy read, `lazy: true`.",
        },
    },
    create: (context) =>
        isEnabledFor(context.filename)
            ? {
                  "CallExpression[callee.name=/^use(Lazy)?Fetch$/]": (node: Rule.Node) =>
                      context.report({ node, messageId: "plainFetch" }),
              }
            : {},
};

export default noPlainFetch;
