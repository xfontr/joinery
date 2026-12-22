import { posix } from "node:path";
import type { Rule } from "eslint";

const LAYERS = "/layers/";

const MOCKERS = new Set(["mock", "doMock", "unmock", "doUnmock", "importActual", "importMock"]);

const aliasFor = (filename: string, appRoot: string, source: string): string | undefined => {
    const target = posix.resolve(posix.dirname(filename), source);

    if (target.startsWith(`${appRoot}${LAYERS}`)) {
        return `#layers/${target.slice(appRoot.length + LAYERS.length)}`;
    }

    if (target.startsWith(`${appRoot}/`)) return `~~/${target.slice(appRoot.length + 1)}`;

    return undefined;
};

const noParentImports: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        fixable: "code",
        docs: {
            description:
                "Inside a Nuxt layer, import anything but a sibling through `#layers/<name>/…` or `~~/…`, never `../`.",
        },
        schema: [],
        messages: {
            parent: "Import this as `{{alias}}`; inside a layer only `./` siblings stay relative.",
            outside:
                "Move this import's target into the app, then import it as `#layers/<name>/…` or `~~/…`.",
        },
    },
    create: (context) => {
        const filename = context.filename.replaceAll("\\", "/");
        const at = filename.indexOf(LAYERS);
        if (at === -1) return {};
        const appRoot = filename.slice(0, at);

        const check = (node: Rule.Node | null | undefined) => {
            if (node?.type !== "Literal" || typeof node.value !== "string") return;
            if (!node.value.startsWith("../")) return;
            const alias = aliasFor(filename, appRoot, node.value);

            if (alias === undefined) {
                context.report({ node, messageId: "outside" });

                return;
            }

            const quote = node.raw?.charAt(0) ?? '"';
            context.report({
                node,
                messageId: "parent",
                data: { alias },
                fix: (fixer) => fixer.replaceText(node, `${quote}${alias}${quote}`),
            });
        };

        return {
            ImportDeclaration: (node) => check(node.source as Rule.Node),
            ExportNamedDeclaration: (node) => check(node.source as Rule.Node | null),
            ExportAllDeclaration: (node) => check(node.source as Rule.Node),
            ImportExpression: (node) => check(node.source as Rule.Node),
            CallExpression: (node) => {
                const { callee } = node;

                if (
                    callee.type === "MemberExpression" &&
                    callee.object.type === "Identifier" &&
                    callee.object.name === "vi" &&
                    callee.property.type === "Identifier" &&
                    MOCKERS.has(callee.property.name)
                ) {
                    check(node.arguments[0] as Rule.Node | undefined);
                }
            },
        };
    },
};

export default noParentImports;
