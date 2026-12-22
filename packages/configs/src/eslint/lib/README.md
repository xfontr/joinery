# 🧩 lib

Every file here is one ESLint concern, exported as a config object. [`index.ts`](./index.ts) lists
them in two arrays: `shared`, which [`node.ts`](../node.ts) and [`vue.ts`](../vue.ts) both spread,
and `vueOnly`, which only `vue.ts` adds. A rule belongs in this folder when it
applies to **every** project the package touches; a rule for one flavour goes in the factory that
composes it instead — see the [package README](../../../README.md#what-the-eslint-factories-bundle).
`routeMeta.ts`, `tailwind.ts`, `i18nKeys.ts`, `layerBoundaries.ts` and `pureDomain.ts` are composed by
no factory: a project opts in by appending `eslint.routeMeta`, `eslint.tailwind(entryPoint)`,
`eslint.i18nKeys(localeGlob)`, `eslint.layerBoundaries({ cores, kit })` or `eslint.pureDomain`
after its factory.

A rule no plugin ships lives in [`../rules`](../rules) as a `joinery/<name>` rule with a
`RuleTester` spec beside it, and a file here switches it on. Every file registers the same plugin
object from [`rules/index.ts`](../rules/index.ts): ESLint throws `Cannot redefine plugin` when two
different objects under one name meet on a file.

## What's here

| File | What it configures |
| --- | --- |
| [`index.ts`](./index.ts) | The `shared` and `vueOnly` lists the factories spread, in order. A plugin preset that needs no local customization is composed straight here instead of getting its own file |
| [`configRoot.ts`](./configRoot.ts) | The calling `eslint.config.*`'s directory, the type-aware parser's `tsconfigRootDir`, so ESLint started from the repo root still resolves each project's tsconfig |
| [`boundaries.ts`](./boundaries.ts) | `@nx/enforce-module-boundaries` and the `depConstraints` table — the enforced copy of the Nx tag table; `pnpm docs:map` renders the readable one into [`boundaries.md`](../../../../../docs/concepts/boundaries.md#the-tag-tables) |
| [`coreIsolation.ts`](./coreIsolation.ts) | `no-restricted-imports` under `**/src/core/**`, keeping the framework-agnostic half of `content`/`i18n` free of the Nuxt and Nitro runtime, and its non-spec files free of relative imports, since plain Node loads them through the `testing` entry and can't resolve an extensionless `./x` |
| [`pureDomain.ts`](./pureDomain.ts) | `no-restricted-imports` and `no-restricted-globals` under `**/domain/**`, keeping a `domain/` folder free of `fs`, subprocesses, `process`, `@clack/prompts` and `adapters/`. Opt-in, appended by `infrastructure/scripts` |
| [`layerIsolation.ts`](./layerIsolation.ts) | `no-restricted-imports` under `app/` and `server/`, keeping both free of the Node-only `tools/` layer and `app/` free of any `server/` path, a package's `server/*` export included, since `app/` ships to the browser |
| [`layerImports.ts`](./layerImports.ts) | `joinery/no-parent-imports` under `layers/`, layer configs exempt: anything but a `./` sibling is imported as `#layers/<name>/…` or `~~/…`, never `../`, so an import reads the same from every file and survives a move. Autofixes. Vue configs only |
| [`constTables.ts`](./constTables.ts) | `joinery/lookup-table-shape`: `constTables` for `**/*.ts` and `constTablesVue` for `**/*.vue` (Vue configs only). A module-scope lookup table keyed by a closed union is `UPPER_SNAKE = { … } as const satisfies Record<K, V>` — never annotated, never `Partial`. `Record<string, …>` and `Record<number, …>` are left alone |
| [`propsInterface.ts`](./propsInterface.ts) | `joinery/props-shape` under `**/*.vue`: `defineProps<Props>()` with `Props` declared as a separate `interface` rather than an inline type literal, and no optional prop defaulted to `undefined`; `vue/define-props-destructuring` puts defaults in a destructure of `defineProps` instead of `withDefaults`, one style that keeps each default beside its name. Vue configs only |
| [`pageShape.ts`](./pageShape.ts) | Under `**/pages/**/*.vue`, lab pages exempt: `vue/max-lines-per-block` at 60 template and 50 script lines, blanks skipped; `vue/max-template-depth` at 5, which a clean page reaches through slot `<template>`s; and `vue/no-restricted-syntax` against `v-for`. A page's template lists its sections, and a section with a name of its own is a component under `components/<page>/`; depth and lists catch the inline section a line count lets through. Vue configs only |
| [`templateI18n.ts`](./templateI18n.ts) | `joinery/template-global-i18n` under `**/*.vue`, requiring the global `$t`/`$te`/`$tm`/`$rt`/`$d`/`$n` inside `<template>` instead of the `useI18n()` binding. Vue configs only |
| [`templateCalls.ts`](./templateCalls.ts) | `joinery/no-template-call` under `**/*.vue`, so a template formats values and never computes them. `$` globals, `v-on` handlers and another component's slot variables pass. In a `v-for`, a plain function given only the row's fields passes (`formatDate(row.at)`); a method, component state or the same call twice in one row goes in the `computed` that builds the list. Vue configs only |
| [`arrowFunctions.ts`](./arrowFunctions.ts) | `prefer-arrow-functions/prefer-arrow-functions` and core `prefer-arrow-callback` for scripts and `**/*.vue`, so `--fix` turns every `function` an arrow can replace into one |
| [`destructuring.ts`](./destructuring.ts) | Core `prefer-destructuring` for scripts and `**/*.vue`, on variable declarations and objects only — array access and assignments are exempt |
| [`typeDefinitions.ts`](./typeDefinitions.ts) | `@typescript-eslint/consistent-type-definitions: interface`: `typeDefinitions` for `**/*.ts` and `typeDefinitionsVue` for `**/*.vue` (Vue configs only) |
| [`useBeforeDefine.ts`](./useBeforeDefine.ts) | `@typescript-eslint/no-use-before-define`, types included: `useBeforeDefine` for `**/*.ts` and `useBeforeDefineVue` for `**/*.vue` (Vue configs only), so every module declares a helper or type, `Props` included, above the code that uses it |
| [`regexp.ts`](./regexp.ts) | `eslint-plugin-regexp`'s `flat/recommended` plus `regexp/no-super-linear-move`, which the preset leaves off and which is the shape of every quadratic regex SonarCloud has reported here |
| [`sonarjs.ts`](./sonarjs.ts) | `eslint-plugin-sonarjs`'s `recommended` preset everywhere but specs, so the issues SonarCloud gates on fail lint first. Spec fixtures trip it by design |
| [`awaitInLoop.ts`](./awaitInLoop.ts) | Core `no-await-in-loop` everywhere but specs. Independent awaits go through `Promise.all`; a loop that must stay sequential carries a block disable saying why |
| [`arrayChains.ts`](./arrayChains.ts) | `joinery/array-chain-shape` and `joinery/no-flat-map-filter` everywhere but specs: an array pipeline chains at most three methods, no `flatMap` sits inside another's callback, and a one-line `flatMap` callback never yields `[]` to drop an item (`cond ? [x] : []`), which is `filter`'s job; a block callback's early `return []` is left alone. Longer plumbing gets a named `const` or function, so each step can be read on its own. `joinery/pure-array-callback` keeps the callbacks of `map`, `filter`, `find`, `some`, `every`, `flatMap`, `reduce` and `sort` free of side effects: no assigning, incrementing or `delete`-ing outside the callback, its parameters included, and no `push`/`add`/`set`/`sort`-style mutator on them. A `reduce` may mutate its own accumulator, a function declared inside the callback is left alone, and `forEach` is where side effects go |
| [`promises.ts`](./promises.ts) | `joinery/no-nested-promise-all` everywhere but specs: a `Promise.all` or `Promise.allSettled` never sits straight inside another's array. The inner batch is an unawaited, named `const`, so it still runs in parallel and each batch reads as one step |
| [`errors.ts`](./errors.ts) | `joinery/no-silent-catch` everywhere but specs: no `.catch(() => [])` and no `catch` block that is empty or only returns a blank (`null`, `[]`, `{}`, a literal) or `continue`s. Swallowing every error turns a bug into an empty result; let it throw, catch only the failure you expect, or disable the line with the reason any failure means the same thing |
| [`functionLength.ts`](./functionLength.ts) | Core `max-lines-per-function` at 60 everywhere but specs, blank lines and comments not counted. A longer function, a `<script setup>` composable included, is several steps that each want a name: split it into named functions or a second composable |
| [`ternaries.ts`](./ternaries.ts) | Core `no-nested-ternary` everywhere but specs |
| [`lengthChecks.ts`](./lengthChecks.ts) | `joinery/length-as-condition`: where only truthiness is read (`if`, loops, `?:`, `!`, `&&`/`||` inside one), a built-in `.length` is tested as `items.length` or `!items.length`, never compared with 0 or 1. It needs type information and fires only when that `length` comes from the standard library, so a type with its own `length`, which could be negative, is left alone |
| [`sortCompare.ts`](./sortCompare.ts) | `@typescript-eslint/require-array-sort-compare` with string arrays included, for `.ts` outside specs, stories and `.storybook/` — the files every flavour type-checks |
| [`ignores.ts`](./ignores.ts) | `baseIgnores` — the glob list every factory feeds into ESLint's `ignores` |
| [`configFiles.ts`](./configFiles.ts) | Turns the type-aware rules off for a project's root `*.config.ts`, which sits outside its tsconfig. Every other rule still lints it, including the inline modules and hooks in a `nuxt.config.ts`. Last in `shared`, so nothing after it turns a type-aware rule back on |
| [`jsonc.ts`](./jsonc.ts) | `eslint-plugin-jsonc`'s `sort-keys`, scoped to `**/projects/*/*.json` so the TMS locale files stay diffable |
| [`format.ts`](./format.ts) | `format/prettier` with the Prettier options inline: `format` for scripts, `formatVue` for `**/*.vue` (Vue configs only), which also turns off every `vue/*` rule of type `layout`, and `formatJson` for `**/*.json` — 2-space `JSON.stringify` layout for `package.json`, since pnpm rewrites them that way. Scripts and `.vue` files also get `@stylistic/padding-line-between-statements`: a blank line around a multi-line `const` and around blocks, and before `return`, because Prettier never adds one |
| [`console.ts`](./console.ts) | `noConsole`: `no-console` at `error` for everything but `**/*.spec.ts`, where the Vitest console guard takes over |
| [`unsafeCode.ts`](./unsafeCode.ts) | `unsafeCode`: core `no-eval`, `no-implied-eval`, `no-new-func`, `no-script-url` and a `no-restricted-properties` ban on the raw-HTML sinks, everywhere but specs. `unsafeCodeVue`: `vue/no-v-html` under `**/*.vue` (Vue configs only) |
| [`e2eFixture.ts`](./e2eFixture.ts) | `eslint-plugin-playwright`'s `flat/recommended` and a `no-restricted-imports` of `test` from `@playwright/test` in `**/e2e/**/*.spec.ts`, so every Playwright spec goes through `@joinery/configs/playwright/utils/test` and its console guard. A shared step named `expect…` counts as an assertion |
| [`disableReasons.ts`](./disableReasons.ts) | `joinery/disable-needs-reason` and `reportUnusedDisableDirectives: "error"`: `disableReasons` for scripts and `disableReasonsVue` for `**/*.vue` (Vue configs only). Every `eslint-disable` names its rules and ends in `-- <why>`, a block disable is closed, and a disable that hides nothing fails |
| [`defaultExports.ts`](./defaultExports.ts) | `joinery/named-default-export`: `defaultExports` for scripts and `defaultExportsVue` for `**/*.vue` (Vue configs only). A default-exported function or class has a name; calls and literals are left alone |
| [`routeMeta.ts`](./routeMeta.ts) | `joinery/require-route-meta` under `server/api/` and `server/routes/`: a top-level `defineRouteMeta` whose `openAPI` object literal has `tags` and `summary`, placed after the `export default` handler. Opt-in, for a Nitro app with `experimental.openAPI` on |
| [`layerBoundaries.ts`](./layerBoundaries.ts) | `joinery/layer-boundaries` under `layers/` and the `kit` paths: the kit uses only itself, a core only itself and the kit, a feature also the cores and never another feature, and no layer anything else outside `layers/`, written or auto-imported. A feature's `app/pages/` may still render another feature's components. Every layer not named in `cores` is a feature. Opt-in, for a Nuxt app split into layers |
| [`tailwind.ts`](./tailwind.ts) | `eslint-plugin-better-tailwindcss`'s `recommended-error` rules under `**/*.vue` and `**/*.ts`, minus `enforce-consistent-line-wrapping`, which fights Prettier. Opt-in: a project with Tailwind spreads `eslint.tailwind(entryPoint, bans?)`, naming its CSS entry point and the colour, type and bracket bans it takes |
| [`i18nKeys.ts`](./i18nKeys.ts) | `@intlify/vue-i18n/no-missing-keys` under `**/*.vue` and `**/*.ts` outside specs, stories and `e2e/`: every static `t()`/`$t()` key exists in the locale files the app names. Opt-in: an app with `@nuxtjs/i18n` spreads `eslint.i18nKeys(localeGlob)` |
| [`vitest.ts`](./vitest.ts) | `@vitest/eslint-plugin`'s `recommended` rules, globals and `typecheck: true`, scoped to `**/*.spec.ts`, plus `vitest/no-restricted-matchers` banning `toHaveBeenNthCalledWith` and snapshots, and `joinery/no-implementation-details`: a spec reads what a component renders, never `wrapper.vm` (bar `vm.$emit`) |

## What doesn't belong here

A file earns its place by **customizing** a plugin's config — a `files` glob, a merged or
overridden rule, a `settings` block — or by switching on a rule from [`../rules`](../rules), as
`templateCalls.ts` does. A plugin preset used exactly as the plugin ships it has nothing
to customize, so it doesn't need a file to hide that fact in: import the plugin and assign its
preset to a const directly in [`index.ts`](./index.ts). The moment it needs a glob or an override,
it graduates into its own file, same as everything else here.
