import type { Rule } from "eslint";

type Node = Rule.Node;

const ARRAY_METHODS = new Set([
    "concat",
    "every",
    "filter",
    "find",
    "findIndex",
    "flat",
    "flatMap",
    "forEach",
    "includes",
    "join",
    "map",
    "reduce",
    "slice",
    "some",
    "sort",
    "toReversed",
    "toSorted",
]);

const MAX_CHAIN = 3;

const arrayMethodOf = (node: Node): string | undefined =>
    node.type === "CallExpression" &&
    node.callee.type === "MemberExpression" &&
    node.callee.property.type === "Identifier" &&
    ARRAY_METHODS.has(node.callee.property.name)
        ? node.callee.property.name
        : undefined;

const receiverOf = (node: Node): Node | undefined =>
    node.type === "CallExpression" && node.callee.type === "MemberExpression"
        ? (node.callee.object as Node)
        : undefined;

const chainLength = (node: Node): number => {
    let length = 0;

    for (let link: Node | undefined = node; link && arrayMethodOf(link); link = receiverOf(link)) {
        length++;
    }

    return length;
};

const continuesChain = (node: Node): boolean => {
    const { parent } = node;

    return parent?.type === "MemberExpression" && arrayMethodOf(parent.parent) !== undefined;
};

const insideFlatMap = (node: Node): boolean => {
    let child = node;

    for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
        if (
            ancestor.type === "CallExpression" &&
            arrayMethodOf(ancestor) === "flatMap" &&
            (ancestor.arguments as Node[]).includes(child)
        ) {
            return true;
        }

        child = ancestor;
    }

    return false;
};

const arrayChainShape: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        docs: {
            description:
                "Keep array pipelines to three chained methods and never nest one `flatMap` in another.",
        },
        schema: [],
        messages: {
            longChain:
                "Split this chain of {{length}} array methods: name an intermediate `const` or move a step into a named function, so no chain runs past three calls.",
            nestedFlatMap:
                "Move this inner `flatMap` into a named function, or collect the items with a `for…of` loop, so no `flatMap` sits inside another.",
        },
    },
    create: (context) => ({
        CallExpression: (node: Node) => {
            const method = arrayMethodOf(node);

            if (!method) return;

            if (!continuesChain(node)) {
                const length = chainLength(node);

                if (length > MAX_CHAIN) {
                    context.report({ node, messageId: "longChain", data: { length: `${length}` } });
                }
            }

            if (method === "flatMap" && insideFlatMap(node)) {
                context.report({ node, messageId: "nestedFlatMap" });
            }
        },
    }),
};

export default arrayChainShape;
