import type { Rule } from "eslint";
import type { AST } from "vue-eslint-parser";
import { templateBodyVisitor } from "./selectorRule.ts";

type Node = AST.Node & { parent?: Node | null };

const rootName = (callee: AST.ESLintExpression | AST.ESLintSuper): string | undefined => {
    let node: AST.ESLintExpression | AST.ESLintSuper = callee;
    while (node.type === "MemberExpression") node = node.object;
    return node.type === "Identifier" ? node.name : undefined;
};

const isEventHandler = (node: Node): boolean => {
    for (let current = node.parent; current; current = current.parent) {
        if (current.type === "VAttribute")
            return current.directive && current.key.name.name === "on";
    }
    return false;
};

const container = (node: Node): AST.VExpressionContainer | undefined => {
    for (let current = node.parent; current; current = current.parent) {
        if (current.type === "VExpressionContainer") return current;
    }
    return undefined;
};

const forScope = (variable: AST.Variable): AST.VExpressionContainer | undefined => {
    for (let current = (variable.id as Node).parent; current; current = current.parent) {
        if (current.type === "VExpressionContainer") return current;
    }
    return undefined;
};

// A `v-for` variable counts only when its list comes from a slot, which the script never sees
const fromSlot = (variable: AST.Variable | null): boolean => {
    if (variable?.kind === "scope") return true;
    if (variable?.kind !== "v-for") return false;
    return (
        forScope(variable)?.references.some((reference) => fromSlot(reference.variable)) ?? false
    );
};

const readsSlot = (call: AST.ESLintCallExpression, scope: AST.VExpressionContainer): boolean => {
    const [start, end] = call.range;
    return scope.references.some(
        ({ id, variable }) => fromSlot(variable) && id.range[0] >= start && id.range[1] <= end,
    );
};

const noTemplateCall: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        docs: {
            description:
                "Disallow template calls that read only component state; derive them in a `computed`.",
        },
        schema: [],
        messages: {
            call: "Move this call into a `computed`; for a `v-for` row, add the value to each row in that `computed`. Template calls are only for `$` globals, event handlers and another component's slot variables.",
        },
    },
    create: (context) => {
        const offends = (node: AST.ESLintCallExpression): boolean => {
            if (rootName(node.callee)?.startsWith("$") || isEventHandler(node)) return false;
            const scope = container(node);
            return !scope || !readsSlot(node, scope);
        };

        const insideOffender = (node: Node): boolean => {
            for (
                let current = node.parent;
                current && current.type !== "VExpressionContainer";
                current = current.parent
            ) {
                if (current.type === "CallExpression" && offends(current)) return true;
            }
            return false;
        };

        return templateBodyVisitor(context, {
            CallExpression: (node: AST.ESLintCallExpression) => {
                if (offends(node) && !insideOffender(node)) {
                    context.report({ node: node as unknown as Rule.Node, messageId: "call" });
                }
            },
        });
    },
};

export default noTemplateCall;
