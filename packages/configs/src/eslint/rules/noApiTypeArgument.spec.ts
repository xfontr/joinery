import { RuleTester } from "eslint";
import tseslint from "typescript-eslint";
import vueParser from "vue-eslint-parser";
import { describe, it } from "vitest";
import noApiTypeArgument from "./noApiTypeArgument.ts";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({ languageOptions: { parser: tseslint.parser } });

const error = { messageId: "typeArgument" };

ruleTester.run("no-api-type-argument", noApiTypeArgument, {
    valid: [
        'useFetch("/api/home");',
        "useCachedFetch(`/api/articles/${slug}`);",
        'await $fetch("/api/settings", { method: "PUT", body });',
        'await $fetch<KitSubscriber>("/v4/subscribers", options);',
        "await $fetch<string>(`${BASE_URL}/${id}`);",
        "useFetch<MenuRow[]>(link.menu);",
        'useState<Home>("/api/home");',
    ],
    invalid: [
        { code: 'useFetch<Home>("/api/home");', errors: [error] },
        { code: 'useLazyFetch<Home>("/api/home");', errors: [error] },
        { code: "useCachedFetch<Article>(`/api/articles/${slug}`);", errors: [error] },
        { code: 'await useRequiredFetch<Home>("/api/home");', errors: [error] },
        { code: 'await $fetch<Libro[]>("/api/libros");', errors: [error] },
        { code: 'await $fetch.raw<Libro[]>("/api/libros");', errors: [error] },
        { code: "useFetch<View>(() => `/api/workflows/${id.value}`);", errors: [error] },
        {
            code: '<script setup lang="ts">\nconst { data } = useFetch<Home>("/api/home");\n</script>',
            filename: "Page.vue",
            languageOptions: {
                parser: vueParser,
                parserOptions: { parser: tseslint.parser },
            },
            errors: [error],
        },
    ],
});
