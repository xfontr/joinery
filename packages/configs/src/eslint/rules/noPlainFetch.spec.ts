import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import { afterAll, describe, it } from "vitest";
import noPlainFetch from "./noPlainFetch.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ROOT = mkdtempSync(join(tmpdir(), "no-plain-fetch-"));

const appWith = (name: string, joinery: string): string => {
    const dir = join(ROOT, name);
    mkdirSync(join(dir, "layers/reading/app"), { recursive: true });
    writeFileSync(join(dir, "package.json"), "{}");
    writeFileSync(
        join(dir, "nuxt.config.ts"),
        `export default defineNuxtConfig({ modules: ["@joinery/nuxt"], joinery: ${joinery} });`,
    );
    writeFileSync(
        join(dir, "layers/reading/nuxt.config.ts"),
        "export default defineNuxtConfig({});",
    );

    return dir;
};

const ON = appWith("on", "{ errorHead: true, cachedFetch: true }");
const OFF = appWith("off", "{ errorHead: true, cachedFetch: false }");
const UNSET = appWith("unset", "{ errorHead: true }");

afterAll(() => {
    rmSync(ROOT, { recursive: true, force: true });
});

const ruleTester = new RuleTester({
    languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser } },
});

const FETCH = 'const { data } = useFetch("/api/home");';

ruleTester.run("no-plain-fetch", noPlainFetch, {
    valid: [
        { code: 'const { data } = useCachedFetch("/api/home");', filename: join(ON, "app/x.ts") },
        { code: 'const data = await $fetch("/api/home");', filename: join(ON, "app/x.ts") },
        { code: FETCH, filename: join(OFF, "app/x.ts") },
        { code: FETCH, filename: join(UNSET, "app/x.ts") },
    ],
    invalid: [
        { code: FETCH, filename: join(ON, "app/x.ts"), errors: [{ messageId: "plainFetch" }] },
        {
            code: '<script setup lang="ts">\nconst { data } = useLazyFetch("/api/home");\n</script>',
            filename: join(ON, "layers/reading/app/x.vue"),
            errors: [{ messageId: "plainFetch" }],
        },
    ],
});
