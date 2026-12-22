import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import noNestedPromiseAll from "./noNestedPromiseAll.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

ruleTester.run("no-nested-promise-all", noNestedPromiseAll, {
    valid: [
        "await Promise.all([readA(), readB()]);",
        "const pages = Promise.all(slugs.map(read)); await Promise.all([readA(), pages]);",
        "await Promise.all(kinds.map((kind) => Promise.all(kind.map(read))));",
    ],
    invalid: [
        {
            code: "await Promise.all([readA(), Promise.all(slugs.map(read))]);",
            errors: [{ messageId: "nested" }],
        },
        {
            code: "await Promise.all([readA(), Promise.allSettled(slugs.map(read))]);",
            errors: [{ messageId: "nested" }],
        },
        {
            code: "await Promise.allSettled([Promise.all(a), Promise.all(b)]);",
            errors: [{ messageId: "nested" }, { messageId: "nested" }],
        },
    ],
});
