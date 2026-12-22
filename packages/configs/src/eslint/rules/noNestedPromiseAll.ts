import { selectorRule } from "./selectorRule.ts";

const COMBINATOR =
    "CallExpression[callee.object.name='Promise'][callee.property.name=/^(all|allSettled)$/]";

const noNestedPromiseAll = selectorRule({
    description: "Never pass a `Promise.all` straight into another `Promise.all`.",
    bans: {
        nested: {
            selector: `${COMBINATOR} > ArrayExpression > ${COMBINATOR}`,
            message:
                "Name this inner batch as a `const` without `await` (`const pages = Promise.all(…);`) and pass the name to the outer `Promise.all`, so each batch reads as one step and still runs in parallel.",
        },
    },
});

export default noNestedPromiseAll;
