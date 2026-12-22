import type { Rule } from "eslint";
import type { Node as TsNode, Program } from "typescript";

const MESSAGE =
    "Test the length itself: write `if (items.length)` for non-empty and `if (!items.length)` for empty, not a comparison with 0 or 1.";

/** Operators, with `.length` on the left, that read as "non-empty" or "empty" against 0 or 1. */
const NON_EMPTY: Record<number, string[]> = { 0: [">", "!==", "!="], 1: [">="] };
const EMPTY: Record<number, string[]> = { 0: ["===", "==", "<="], 1: ["<"] };

const MIRRORED: Record<string, string> = { ">": "<", "<": ">", ">=": "<=", "<=": ">=" };

interface TypedServices {
    program?: Program;
    esTreeNodeToTSNodeMap?: { get: (node: unknown) => TsNode };
}

type Expression = Rule.Node | { type: string };

const isLength = (node: Expression): boolean =>
    node.type === "MemberExpression" &&
    "computed" in node &&
    !node.computed &&
    node.property.type === "Identifier" &&
    node.property.name === "length";

const literalValue = (node: Expression): unknown =>
    node.type === "Literal" && "value" in node ? node.value : undefined;

/** Whether only the truthiness of `node`'s value is read, so a number can stand in for a boolean. */
const isCondition = (node: Rule.Node): boolean => {
    const { parent } = node as { parent: Rule.Node | null };

    switch (parent?.type) {
        case "IfStatement":
        case "WhileStatement":
        case "DoWhileStatement":
        case "ConditionalExpression":
        case "ForStatement":
            return (parent.test as Rule.Node | null) === node;
        case "UnaryExpression":
            return parent.operator === "!";
        case "LogicalExpression":
            return parent.operator !== "??" && isCondition(parent);
        default:
            return false;
    }
};

/** The `.length` side and whether the comparison means "empty", or undefined for anything else. */
const verdict = (node: Rule.Node): { length: Rule.Node; empty: boolean } | undefined => {
    if (node.type !== "BinaryExpression") return undefined;

    const onLeft = isLength(node.left);
    const length = (onLeft ? node.left : node.right) as Rule.Node;
    const value = literalValue(onLeft ? node.right : node.left);

    if (!isLength(length) || (value !== 0 && value !== 1)) return undefined;

    const operator = onLeft ? node.operator : (MIRRORED[node.operator] ?? node.operator);

    if (NON_EMPTY[value]?.includes(operator)) return { length, empty: false };
    if (EMPTY[value]?.includes(operator)) return { length, empty: true };

    return undefined;
};

const lengthAsCondition: Rule.RuleModule = {
    meta: {
        type: "suggestion",
        fixable: "code",
        docs: {
            description: "Test a built-in `.length` directly instead of comparing it with 0 or 1.",
        },
        messages: { compare: MESSAGE },
        schema: [],
    },
    create: (context) => {
        const services = context.sourceCode.parserServices as TypedServices | undefined;
        const program = services?.program;
        const toTs = services?.esTreeNodeToTSNodeMap;

        if (!program || !toTs) return {};

        const checker = program.getTypeChecker();

        // Only the standard library's `length` is never negative; a type's own `length` may be.
        const isBuiltIn = (length: Rule.Node): boolean => {
            if (length.type !== "MemberExpression") return false;

            const declarations =
                checker.getSymbolAtLocation(toTs.get(length.property))?.declarations ?? [];

            return (
                declarations.length > 0 &&
                declarations.every((declaration) =>
                    program.isSourceFileDefaultLibrary(declaration.getSourceFile()),
                )
            );
        };

        return {
            BinaryExpression: (node: Rule.Node) => {
                const found = verdict(node);

                if (!found || !isCondition(node) || !isBuiltIn(found.length)) return;

                const text = context.sourceCode.getText(found.length);

                context.report({
                    node,
                    messageId: "compare",
                    fix: (fixer) => fixer.replaceText(node, found.empty ? `!${text}` : text),
                });
            },
        };
    },
};

export default lengthAsCondition;
