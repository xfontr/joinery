import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import lengthAsCondition from "./lengthAsCondition.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
    languageOptions: {
        parser: tseslint.parser,
        parserOptions: {
            projectService: { allowDefaultProject: ["lengthAsCondition.fixture.ts"] },
            tsconfigRootDir: import.meta.dirname,
        },
    },
});

const filename = `${import.meta.dirname}/lengthAsCondition.fixture.ts`;

const declared = "declare const items: string[]; declare const title: string;";

ruleTester.run("length-as-condition", lengthAsCondition, {
    valid: [
        { filename, code: `${declared} if (items.length) {}` },
        { filename, code: `${declared} const hasItems = items.length > 0;` },
        { filename, code: `${declared} if (items.length > 2) {}` },
        { filename, code: `${declared} if (items.length === count()) {}` },
        {
            filename,
            code: "declare const odd: { length: number }; if (odd.length > 0) {}",
        },
        {
            filename,
            code: "declare const maybe: string[] | undefined; if (maybe?.length === 0) {}",
        },
        { filename, code: `${declared} const value = items.length > 0 ?? true;` },
    ],
    invalid: [
        {
            filename,
            code: `${declared} if (items.length > 0) {}`,
            output: `${declared} if (items.length) {}`,
            errors: [{ messageId: "compare" }],
        },
        {
            filename,
            code: `${declared} if (items.length === 0) {}`,
            output: `${declared} if (!items.length) {}`,
            errors: [{ messageId: "compare" }],
        },
        {
            filename,
            code: `${declared} while (0 < title.length) {}`,
            output: `${declared} while (title.length) {}`,
            errors: [{ messageId: "compare" }],
        },
        {
            filename,
            code: `${declared} const label = items.length >= 1 ? "some" : "none";`,
            output: `${declared} const label = items.length ? "some" : "none";`,
            errors: [{ messageId: "compare" }],
        },
        {
            filename,
            code: `${declared} if (ready && items.length < 1) {}`,
            output: `${declared} if (ready && !items.length) {}`,
            errors: [{ messageId: "compare" }],
        },
        {
            filename,
            code: `${declared} const missing = !(items.length !== 0);`,
            output: `${declared} const missing = !(items.length);`,
            errors: [{ messageId: "compare" }],
        },
    ],
});
