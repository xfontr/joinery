import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import noFlatMapFilter from "./noFlatMapFilter.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

ruleTester.run("no-flat-map-filter", noFlatMapFilter, {
    valid: [
        "items.flatMap((item) => item.parts);",
        "items.flatMap((item) => [item.a, item.b]);",
        "items.filter(isOn).map(toRow);",
        "items.map((item) => (item.on ? [item] : []));",
        "items.flatMap((item) => { const read = () => []; return read(); });",
        "items.flatMap((item) => { if (!item.on) return []; return [item.id]; });",
        "items.flatMap(function (item) { return item.on ? [item.id] : []; });",
        "items.flatMap(toParts, (part) => (part ? [part] : []));",
    ],
    invalid: [
        {
            code: "items.flatMap((item) => (item.on ? [item.id] : []));",
            errors: [{ messageId: "emptyBranch" }],
        },
        {
            code: "items.flatMap((item) => (!item.on ? [] : [item.id]));",
            errors: [{ messageId: "emptyBranch" }],
        },
        {
            code: "items.flatMap((item) => (item.a ? [1] : item.b ? [2] : []));",
            errors: [{ messageId: "emptyBranch" }],
        },
    ],
});
