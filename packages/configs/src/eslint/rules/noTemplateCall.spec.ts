import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import { describe, it } from "vitest";
import noTemplateCall from "./noTemplateCall.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
    languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser } },
});

const template = (body: string) => ({ code: `<template>${body}</template>`, filename: "x.vue" });

ruleTester.run("no-template-call", noTemplateCall, {
    valid: [
        template("<p>{{ total }}</p>"),
        template('<p>{{ $t("title") }}</p>'),
        template('<p>{{ $route.path.startsWith("/a") }}</p>'),
        template('<button @click="save()">Save</button>'),
        template('<Item v-slot="{ item }">{{ label(item) }}</Item>'),
        template('<li v-for="row in rows">{{ format(row.at) }}</li>'),
        template('<li v-for="(row, order) in rows" :id="anchor(row.id, order, \'x\')" />'),
        template('<li v-for="row in rows">{{ format(row.at) }} {{ format(row.until) }}</li>'),
        template('<li v-for="row in rows" @click="open(row, total)">{{ row }}</li>'),
        template('<li v-for="row in rows" :title="$t(\'a\', row)">{{ $t("a", row) }}</li>'),
        template('<Table v-slot="{ rows }"><li v-for="row in rows">{{ format(row) }}</li></Table>'),
        template(
            '<Table v-slot="{ groups }"><ul v-for="group in groups"><li v-for="row in group.rows">{{ format(row) }}</li></ul></Table>',
        ),
        { code: "const total = sum(items);", filename: "x.ts" },
    ],
    invalid: [
        { ...template("<p>{{ format(total) }}</p>"), errors: [{ messageId: "call" }] },
        { ...template('<p :class="classes()" />'), errors: [{ messageId: "call" }] },
        {
            ...template("<p>{{ outer(inner(total)) }}</p>"),
            errors: [{ messageId: "call", column: 17 }],
        },
        {
            ...template('<li v-for="row in rows">{{ format(total) }}</li>'),
            errors: [{ messageId: "call" }],
        },
        {
            ...template('<li v-for="row in rows">{{ style(row, carried) }}</li>'),
            errors: [{ messageId: "call" }],
        },
        {
            ...template('<li v-for="row in rows">{{ row.names.join(", ") }}</li>'),
            errors: [{ messageId: "call" }],
        },
        {
            ...template('<li v-for="row in rows">{{ outer(inner(row)) }}</li>'),
            errors: [{ messageId: "call", column: 38 }],
        },
        {
            ...template('<li v-for="row in rows" :title="label(row.id)">{{ label(row.id) }}</li>'),
            errors: [{ messageId: "repeat" }],
        },
        {
            ...template('<li v-for="(row, order) in rows" :class="seen.has(order) && \'in\'" />'),
            errors: [{ messageId: "call" }],
        },
    ],
});
