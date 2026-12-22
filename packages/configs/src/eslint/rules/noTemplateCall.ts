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

const isRowRead = (variable: AST.Variable | null): boolean =>
    variable?.kind === "v-for" || variable?.kind === "scope";

/** A plain function given only the row's own fields or literals, such as `formatDate(row.at)`. */
const formatsRow = (call: AST.ESLintCallExpression, scope: AST.VExpressionContainer): boolean => {
    if (call.callee.type !== "Identifier") return false;
    const [start, end] = call.range;

    const args = scope.references.filter(
        ({ id }) =>
            id.range[0] >= call.callee.range[1] && id.range[1] <= end && id.range[0] >= start,
    );

    return args.length > 0 && args.every(({ variable }) => isRowRead(variable));
};

const row = (node: Node): AST.VElement | undefined => {
    for (let current = node.parent; current; current = current.parent) {
        if (
            current.type === "VElement" &&
            current.startTag.attributes.some(
                (attribute) => attribute.directive && attribute.key.name.name === "for",
            )
        )
            return current;
    }

    return undefined;
};

const noTemplateCall: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        docs: {
            description:
                "Disallow template calls that compute from component state or repeat within a row; derive them in a `computed`.",
        },
        schema: [],
        messages: {
            call: "Move this call into a `computed`; in a `v-for`, add the value to each row of the `computed` that builds the list. A template calls only `$` globals, event handlers, another component's slot variables, and a plain function given the row's own fields.",
            repeat: "Add this value to each row of the `computed` that builds the list; the row calls it more than once.",
        },
    },
    create: (context) => {
        const formatted = new Map<AST.VElement, Map<string, AST.ESLintCallExpression[]>>();

        const offends = (node: AST.ESLintCallExpression): boolean => {
            if (rootName(node.callee)?.startsWith("$") || isEventHandler(node)) return false;
            const scope = container(node);

            return !scope || !(readsSlot(node, scope) || formatsRow(node, scope));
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

        const record = (node: AST.ESLintCallExpression): void => {
            const scope = container(node);
            const element = row(node);
            if (!scope || !element || readsSlot(node, scope) || !formatsRow(node, scope)) return;

            const calls = formatted.get(element) ?? new Map<string, AST.ESLintCallExpression[]>();
            const text = context.sourceCode.getText(node as unknown as Rule.Node);
            calls.set(text, [...(calls.get(text) ?? []), node]);
            formatted.set(element, calls);
        };

        return templateBodyVisitor(context, {
            CallExpression: (node: AST.ESLintCallExpression) => {
                if (insideOffender(node)) return;

                if (offends(node)) {
                    context.report({ node: node as unknown as Rule.Node, messageId: "call" });

                    return;
                }

                if (!isEventHandler(node) && !rootName(node.callee)?.startsWith("$")) record(node);
            },
            "VElement:exit": (element: AST.VElement) => {
                for (const [, calls] of formatted.get(element) ?? []) {
                    for (const call of calls.slice(1)) {
                        context.report({ node: call as unknown as Rule.Node, messageId: "repeat" });
                    }
                }

                formatted.delete(element);
            },
        });
    },
};

export default noTemplateCall;
