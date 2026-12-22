import type { Rule } from "eslint";

const MESSAGE =
    "Let this error throw, or catch only the failure you expect and say so (`if (isMissing(error)) return null; throw error;`). Swallowing every error turns a bug into an empty result. If any failure really means the same thing here, disable this line with that reason.";

/** The few fields the check reads; TypeScript's `as` and `satisfies` nodes aren't in ESTree's types. */
interface Loose {
    type: string;
    name?: string;
    elements?: unknown[];
    properties?: unknown[];
    expressions?: unknown[];
    expression?: Loose;
    argument?: Loose | null;
    body?: Loose | Loose[];
}

/** A value that carries nothing about what went wrong: a literal, `undefined`, `[]` or `{}`. */
const isBlank = (value: Loose | null | undefined): boolean => {
    if (!value) return true;

    switch (value.type) {
        case "Literal":
            return true;
        case "Identifier":
            return value.name === "undefined";
        case "ArrayExpression":
            return value.elements?.length === 0;
        case "ObjectExpression":
            return value.properties?.length === 0;
        case "TemplateLiteral":
            return value.expressions?.length === 0;
        default:
            // `[] as Page[]` and `{} satisfies Options` are still blank
            return value.expression !== undefined && isBlank(value.expression);
    }
};

const isSilentBlock = (statements: Loose[]): boolean => {
    if (statements.length === 0) return true;
    if (statements.length > 1) return false;

    const [only] = statements;
    if (only?.type === "ContinueStatement" || only?.type === "BreakStatement") return true;

    return only?.type === "ReturnStatement" && isBlank(only.argument);
};

const isSilentHandler = (handler: Loose | undefined): boolean => {
    if (handler?.type !== "ArrowFunctionExpression" && handler?.type !== "FunctionExpression") {
        return false;
    }

    const body = handler.body as Loose;

    return body.type === "BlockStatement" ? isSilentBlock(body.body as Loose[]) : isBlank(body);
};

const noSilentCatch: Rule.RuleModule = {
    meta: {
        type: "problem",
        docs: {
            description:
                "Never swallow every error into an empty value: no `.catch(() => [])` and no `catch {}` that only returns a blank.",
        },
        schema: [],
        messages: { silent: MESSAGE },
    },
    create: (context) => ({
        "CallExpression[callee.property.name='catch']": (node: Rule.Node) => {
            if (node.type !== "CallExpression") return;
            const handler = node.arguments[0] as (Loose & Rule.Node) | undefined;

            if (handler && isSilentHandler(handler)) {
                context.report({ node: handler, messageId: "silent" });
            }
        },
        CatchClause: (node: Rule.Node) => {
            if (node.type !== "CatchClause") return;
            const statements = node.body.body as Loose[];

            // An empty catch that says why, as `no-empty` already asks for, is a decision
            const explained =
                statements.length === 0 &&
                context.sourceCode.getCommentsInside(node.body).length > 0;

            if (!explained && isSilentBlock(statements))
                context.report({ node, messageId: "silent" });
        },
    }),
};

export default noSilentCatch;
