import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import { describe, it } from "vitest";
import pureArrayCallback from "./pureArrayCallback.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

const sideEffect = [{ messageId: "sideEffect" }];

ruleTester.run("pure-array-callback", pureArrayCallback, {
    valid: [
        "items.forEach((item) => { seen.add(item); });",
        "for (const item of items) seen.add(item);",
        "items.map((item) => { const row = []; row.push(item); return row; });",
        "items.map((item) => { let total = 0; total += item.size; return total; });",
        "items.reduce((acc, item) => { acc.push(item.id); return acc; }, []);",
        "items.reduce((acc, item) => { acc[item.id] = item; return acc; }, {});",
        "items.map((item) => [...item.tags].sort());",
        "items.map((item) => item.tags.slice().reverse());",
        "items.map((item) => ({ onClick: () => { state.open = item.id; } }));",
        "items.map((item) => { function bump() { count += 1; } return bump; });",
        "items.filter((item) => document.getElementById(item.id) !== null);",
    ],
    invalid: [
        {
            code: "items.filter((id) => { if (seen.has(id)) return false; seen.add(id); return true; });",
            errors: sideEffect,
        },
        { code: "items.filter((node) => { notes.push(node); return true; });", errors: sideEffect },
        {
            code: "let count = 0; items.filter((list) => (count += list.length) < 3);",
            errors: sideEffect,
        },
        { code: "items.map((item) => { truncated++; return item; });", errors: sideEffect },
        { code: "items.map((item) => { item.done = true; return item; });", errors: sideEffect },
        { code: "items.map(({ tags }) => tags.sort());", errors: sideEffect },
        {
            code: "items.some((item) => { delete cache[item.id]; return false; });",
            errors: sideEffect,
        },
        {
            code: "items.map((item) => { this.total += item.size; return item; });",
            errors: sideEffect,
        },
        {
            code: "items.map((item) => { byId.get(item.id)!.push(item); return item; });",
            errors: sideEffect,
        },
        {
            code: "items.reduce((acc, item) => { other.push(item); return acc; }, []);",
            errors: sideEffect,
        },
        {
            code: "items.reduce((acc, item) => { item.seen = true; return acc; }, 0);",
            errors: sideEffect,
        },
        {
            code: "items.sort((a, b) => { calls += 1; return a - b; });",
            errors: sideEffect,
        },
        {
            code: "items.map(function (item) { list.push(item); return item; });",
            errors: sideEffect,
        },
    ],
});
