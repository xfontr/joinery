import type { Rule } from "eslint";

type Node = Rule.Node;

const yieldsEmpty = (node: Node): boolean => {
    if (node.type === "ConditionalExpression") {
        return yieldsEmpty(node.consequent as Node) || yieldsEmpty(node.alternate as Node);
    }

    return node.type === "ArrayExpression" && node.elements.length === 0;
};

const noFlatMapFilter: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        docs: {
            description:
                "Filter with `filter`, never with a one-line `flatMap` callback that yields `[]`.",
        },
        schema: [],
        messages: {
            emptyBranch:
                "Drop items with `.filter(…)` before this step, with a type guard when the type must narrow, instead of yielding `[]` from the `flatMap` callback.",
        },
    },
    create: (context) => ({
        "CallExpression[callee.property.name='flatMap'] > ArrowFunctionExpression.arguments:first-child[expression=true]":
            (node: Node) => {
                if (node.type !== "ArrowFunctionExpression") return;

                const body = node.body as Node;

                if (yieldsEmpty(body)) context.report({ node: body, messageId: "emptyBranch" });
            },
    }),
};

export default noFlatMapFilter;
