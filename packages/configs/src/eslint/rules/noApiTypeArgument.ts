import type { Rule } from "eslint";

interface Node {
    type: string;
    [field: string]: unknown;
}

const API_PREFIX = "/api/";

const FETCHER = /^(?:\$fetch|use\w*Fetch)$/;

const calleeName = (callee: Node): unknown => {
    if (callee.type === "Identifier") return callee.name;

    const object = callee.object as Node | undefined;

    return callee.type === "MemberExpression" && object?.type === "Identifier"
        ? object.name
        : undefined;
};

const pathOf = (node: Node | undefined): string | undefined => {
    if (node?.type === "Literal" && typeof node.value === "string") return node.value;

    if (node?.type === "TemplateLiteral") {
        const [head] = node.quasis as { value: { cooked: string } }[];

        return head?.value.cooked;
    }

    if (node?.type === "ArrowFunctionExpression") return pathOf(node.body as Node);

    return undefined;
};

const noApiTypeArgument: Rule.RuleModule = {
    meta: {
        type: "problem",
        docs: {
            description:
                "Forbid a type argument on a fetch of the app's own `/api/` route, which Nitro already types.",
        },
        schema: [],
        messages: {
            typeArgument:
                "Drop the type argument: Nitro types an `/api/` response from its handler, and this one only casts it. To change the type, change the handler's return type.",
        },
    },
    create: (context) => ({
        CallExpression: (node: Rule.Node) => {
            const call = node as unknown as Node;
            const typeArguments = call.typeArguments as Rule.Node | undefined;
            const [request] = call.arguments as Node[];

            if (!typeArguments || !FETCHER.test(String(calleeName(call.callee as Node)))) return;
            if (!pathOf(request)?.startsWith(API_PREFIX)) return;

            context.report({ node: typeArguments, messageId: "typeArgument" });
        },
    }),
};

export default noApiTypeArgument;
