import type { Rule, Scope } from "eslint";

type Node = Rule.Node;
type FunctionNode = Extract<Node, { type: "ArrowFunctionExpression" | "FunctionExpression" }>;

const PURE_METHODS = new Set([
    "every",
    "filter",
    "find",
    "findIndex",
    "findLast",
    "findLastIndex",
    "flatMap",
    "map",
    "reduce",
    "reduceRight",
    "some",
    "sort",
    "toSorted",
]);

const MUTATORS = new Set([
    "add",
    "clear",
    "copyWithin",
    "delete",
    "fill",
    "pop",
    "push",
    "reverse",
    "set",
    "shift",
    "sort",
    "splice",
    "unshift",
]);

// These hand back an element the receiver already holds, so mutating the result mutates the receiver.
const ELEMENT_READS = new Set(["at", "find", "findLast", "get"]);

const isFunction = (node: Node): node is FunctionNode =>
    node.type === "ArrowFunctionExpression" || node.type === "FunctionExpression";

const enclosingFunction = (node: Node): FunctionNode | undefined => {
    for (let current: Node | null = node.parent; current; current = current.parent) {
        if (isFunction(current)) return current;
        if (current.type === "FunctionDeclaration") return undefined;
    }

    return undefined;
};

const pureMethodOf = (fn: FunctionNode): string | undefined => {
    const call = fn.parent;

    if (call.type !== "CallExpression" || call.arguments[0] !== fn) return undefined;

    if (call.callee.type !== "MemberExpression" || call.callee.property.type !== "Identifier") {
        return undefined;
    }

    return PURE_METHODS.has(call.callee.property.name) ? call.callee.property.name : undefined;
};

const rootOf = (node: Node): Node => {
    switch (node.type as string) {
        case "MemberExpression":
            return rootOf((node as Extract<Node, { type: "MemberExpression" }>).object as Node);
        case "ChainExpression":
        case "TSNonNullExpression":
        case "TSAsExpression":
        case "TSSatisfiesExpression":
            return rootOf((node as unknown as { expression: Node }).expression);

        case "CallExpression": {
            const { callee } = node as Extract<Node, { type: "CallExpression" }>;

            return callee.type === "MemberExpression" &&
                callee.property.type === "Identifier" &&
                ELEMENT_READS.has(callee.property.name)
                ? rootOf(callee.object as Node)
                : node;
        }

        default:
            return node;
    }
};

const variableOf = (scope: Scope.Scope | null, name: string): Scope.Variable | undefined => {
    for (let current = scope; current; current = current.upper) {
        const found = current.set.get(name);

        if (found) return found;
    }

    return undefined;
};

const pureArrayCallback: Rule.RuleModule = {
    meta: {
        type: "problem",
        docs: {
            description:
                "Keep `map`, `filter`, `reduce` and the other array callbacks free of side effects.",
        },
        schema: [],
        messages: {
            sideEffect:
                "Move `{{target}}` out of this `{{method}}` callback: compute it with a `for…of` loop, or carry it in a `reduce` accumulator, so the callback only returns its value.",
        },
    },
    create: (context) => {
        const { sourceCode } = context;

        const ownsOutside = (target: Node, callback: FunctionNode, method: string): boolean => {
            const root = rootOf(target);

            if (root.type === "ThisExpression") return true;
            if (root.type !== "Identifier") return false;

            const variable = variableOf(sourceCode.getScope(root), root.name);

            if (!variable) return true;

            const [definition] = variable.defs;

            if (definition?.type === "Parameter" && definition.node === callback) {
                const accumulator = callback.params[0];

                return !(
                    method.startsWith("reduce") &&
                    accumulator?.type === "Identifier" &&
                    accumulator.name === root.name
                );
            }

            const [start, end] = callback.range ?? [0, 0];
            const [from] = variable.scope.block.range ?? [0, 0];

            return from < start || from >= end;
        };

        const check = (node: Node, target: Node): void => {
            const callback = enclosingFunction(node);

            if (!callback) return;

            const method = pureMethodOf(callback);

            if (!method || !ownsOutside(target, callback, method)) return;

            context.report({
                node,
                messageId: "sideEffect",
                data: { method, target: sourceCode.getText(target) },
            });
        };

        return {
            AssignmentExpression: (node: Node) => {
                if (node.type === "AssignmentExpression") check(node, node.left as Node);
            },
            UpdateExpression: (node: Node) => {
                if (node.type === "UpdateExpression") check(node, node.argument as Node);
            },
            "UnaryExpression[operator='delete']": (node: Node) => {
                if (node.type === "UnaryExpression") check(node, node.argument as Node);
            },
            CallExpression: (node: Node) => {
                if (node.type !== "CallExpression" || node.callee.type !== "MemberExpression")
                    return;

                const { property, object } = node.callee;

                if (property.type === "Identifier" && MUTATORS.has(property.name)) {
                    check(node, object as Node);
                }
            },
        };
    },
};

export default pureArrayCallback;
