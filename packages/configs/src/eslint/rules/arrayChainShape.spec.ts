import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import arrayChainShape from "./arrayChainShape.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

ruleTester.run("array-chain-shape", arrayChainShape, {
    valid: [
        "items.filter(isOn).map(toRow).sort(byName);",
        "const kept = items.filter(isOn).map(toRow); kept.sort(byName).slice(0, 3);",
        "text.split(',').map(trim).filter(Boolean).join(' ');",
        "items.flatMap(toParts).flatMap(toWords);",
        "items.flatMap((item) => toParts(item));",
        "const toParts = (item) => item.parts.flatMap(toWords); items.flatMap(toParts);",
    ],
    invalid: [
        {
            code: "items.filter(isOn).sort(byName).slice(0, 3).map(toRow);",
            errors: [{ messageId: "longChain", data: { length: "4" } }],
        },
        {
            code: "rows.map(a).filter(b).map(c).filter(d).join('');",
            errors: [{ messageId: "longChain", data: { length: "5" } }],
        },
        {
            code: "stages.flatMap((stage) => stage.items.flatMap((item) => item.days));",
            errors: [{ messageId: "nestedFlatMap" }],
        },
        {
            code: "stages.flatMap((stage) => stage.items.map((item) => item.days.flatMap(toDay)));",
            errors: [{ messageId: "nestedFlatMap" }],
        },
    ],
});
