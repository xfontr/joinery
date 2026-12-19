---
name: writing-tests
description: The spec conventions for this repo — globals are off, specs sit beside their subject, titles name the failure being pinned, specs assert observable behaviour rather than copy, call order or internals, and every boundary has one recipe. Use when adding or changing any *.spec.ts anywhere in the workspace.
---

# Writing specs here

Every `vitest.config.ts` wraps a [`@joinery/configs`](../../../packages/configs/src/vitest/node.ts)
preset, so these conventions hold everywhere. **A change to behaviour fails a spec; a change that
alters none (copy, a margin, two independent calls reordered) leaves it green.**

## The three things that break first

- **`globals: false`.** Import `describe`, `it`, `expect` and `vi` from `vitest` in every file.
- **The spec sits beside its subject**, same basename. No `__tests__`, no fixtures directory; the
  `__mocks__` folders in huella-legal's layers feed Storybook only. Test data is a `const` in the
  spec; a content value (`Entry`, `Term`, `Author`, `Asset`) comes from the seeded `fake*`
  factories in `@joinery/content/testing`, overriding only the asserted fields, and other
  incidental text from the same seeded `faker`. An app's `e2e/` is the exception: it tests the
  built app, so its specs, MSW preload, fakes and helpers live there.
- **Console output fails the spec.** Stub and assert expected output:
  `vi.spyOn(console, "warn").mockImplementation(() => {})`; spies are restored after each test.
  Playwright specs import `test` from `@joinery/configs/playwright/utils/test`.
  [`0032`](../../../docs/decisions/0032-console-output-policy.md) has the policy.

## Titles name the failure, not the function

A title says what would be true if the code were wrong. No "should", no restating the method name:

```ts
it("keys by vendor, project and locale so tenants never share a payload", () => {
it("hands the transport to the provider, so it can never be built unable to fetch", async () => {
it("rejects an unregistered vendor name instead of returning a broken provider", async () => {
```

`it.each` covers validation matrices, as in
[`TolgeeProvider.spec.ts`](../../../packages/i18n/src/core/adapters/providers/TolgeeProvider.spec.ts).

## What not to test

A spec that pins nothing costs every check forever. When a row fits, write no spec, or delete it.

| Don't spec | Because |
| --- | --- |
| A component with no branch, handler or computed value | It only shows what it was given, and the page or parent spec already renders it |
| A one-line wrapper (`useContact = () => useFormPost(url)`) or a re-export | The wrapped function has the spec |
| A page whose children and shared mapper have specs | Test the wiring only they can't reach, in one test, or not at all |
| Config, constants, a route table, rule severities | The expected value is copied from the source, so the spec fails on every change and catches none |
| What Vue, Nuxt or a library does: a prop rendering, a `v-if`, `useFetch` being called | The framework has its own tests |
| A case a lower level already pins | Push it down; an e2e or page spec covers only the wiring below can't |
| Anything only to reach a coverage threshold | A threshold catches collapse; it never asks for a spec |

**A mock in an app costs a Nuxt boot.** Any `vi.mock`, `mockNuxtImport` or `mockComponent` in a spec
under `app/` moves the whole file to `nuxt-isolated`, about 1 s a file against ~50 ms in the shared
project. Never mock the app's own composable when `serveEndpoint` can answer its request, and
delete a `mockNuxtImport("useSeoMeta" | "useHead")` that nothing asserts on.

## What a spec asserts

| Assert | Not | Why |
| --- | --- | --- |
| Copy computed from data — a status mapped to its label, a count worded | Static copy — a heading, an intro, a button's wording | A reworded heading is not a regression. In an app with i18n the spec merges placeholder messages and asserts on those, so copy can't reach it at all |
| The outcome: the request sent, the file written, the state left behind | Which call came when (`toHaveBeenNthCalledWith`) | A reorder that changes nothing must not fail. Lint bans it |
| What renders: text, `aria-*`, a prop handed to a child | `wrapper.vm`; a class where an `aria-*` attribute or the text carries the same state | The instance changes without behaviour changing, and lint bans it. A class is fine when it is the only trace of the state |
| The values that matter | A snapshot | It passes whatever it was first given and fails on every unrelated change. Lint bans it |
| The real implementation, or a working fake | A copy of production logic written into the spec | A copy drifts from the original and keeps passing; the copied `assertForm` in four route specs had |

**Fakes before mocks.** A fake that behaves lets a spec assert state;
[`operations.spec.ts`](../../../apps/wp-editor/server/services/operations.spec.ts) uses no mocks at
all. Assert a call only when the call is the outcome (the mail sent), never as a stand-in for state.
Asserting the argv handed to a mocked one-line adapter tests the mock.

**Type every fixture**: build it with the real mapper (`toArticleSummary(fakeEntry())`) or write it
with `satisfies`, so a schema change fails at typecheck.

## The boundary recipes

A mock sits at the edge of what the code owns, never inside it.

| Subject | The boundary | Example |
| --- | --- | --- |
| A Nuxt module | `vi.mock("@nuxt/kit")` | [`module.spec.ts`](../../../packages/content/src/nuxt/module.spec.ts) |
| A cached server route in a package | `nitropack/runtime` + `ofetch` | [`translations.get.spec.ts`](../../../packages/i18n/src/nuxt/runtime/server/translations.get.spec.ts) |
| A route, middleware or plugin in an app's `server/` | `stubNitro()` from `@joinery/configs/vitest/utils/nitro`, before the dynamic `import()` | [`newsletter.post.spec.ts`](../../../apps/huella-legal/layers/newsletter/server/api/newsletter.post.spec.ts) |
| A page or composable reading the app's own API | `serveEndpoint` from `@joinery/configs/vitest/utils/nuxt` answers the route until the test ends; the real `useFetch` runs | [`WorkflowHomePanel.spec.ts`](../../../apps/developer-portal/layers/workflows/app/components/WorkflowHomePanel.spec.ts) |
| A developer-portal snapshot artifact's data | The pure mapper in the layer's `shared/`, in the node project with no mock; a page spec, if any, `mockNuxtImport("<name>Artifact")` over a `vi.hoisted` state | [`decisionReports.spec.ts`](../../../apps/developer-portal/layers/decisions/shared/decisionReports.spec.ts) |
| A composable reading a third-party API | `serveEndpoint` on the absolute URL | [`useIssues.spec.ts`](../../../apps/developer-portal/layers/github/app/composables/useIssues.spec.ts) |
| Nuxt Content | `mockNuxtImport("queryCollection")` returning an in-memory collection | [`changelog.spec.ts`](../../../apps/developer-portal/layers/projects/app/pages/changelog.spec.ts) |
| A provider | nothing — inject a fake `HttpClient` through the port | [`TolgeeProvider.spec.ts`](../../../packages/i18n/src/core/adapters/providers/TolgeeProvider.spec.ts) |
| A filesystem | a real `mkdtemp` folder | [`operations.spec.ts`](../../../apps/wp-editor/server/services/operations.spec.ts) |
| A vendor, from an app's e2e | nothing — preload MSW with the package's `testing` handlers | [`server.ts`](../../../apps/huella-legal/e2e/server.ts) |

Nitro auto-imports `defineEventHandler`, `useRuntimeConfig`, `getRequestHeaders` and the rest at
build time, so a server file imports none of them and they do not exist under vitest. `stubNitro`
stubs `defineEventHandler` and h3's own `createError`; anything else the file reads is a
`vi.stubGlobal` beside it. Another layer's server util (`assertForm`) is stubbed with the real
export, imported by relative path — `#layers/…` resolves for types only in the node project.

## Mounting

- **Mount real components.** Nuxt UI renders in happy-dom; a hand-written stub of `UCard` or
  `UButton` re-implements it and hides what the real one does — the developer-portal stubs hid a
  `<button>` the specs then clicked by mistake. Stub only a child that has its own spec, and give
  the stub a `const` so `findComponent(Stub)` finds it; a child that only hands its slot props on
  is `slotStub({ … })`, as `FormChallenge` is in every form spec.
- **One mount per test.** Two mounts of a page in one test share its `useFetch` key while the first
  is alive, so the second sees the first's data. Between tests Nuxt purges it on unmount, except
  for a read with its own `getCachedData`, such as huella-legal's `useCachedFetch`, whose spec
  calls `clearNuxtData()` in a `beforeEach`.
- **A composable runs in `withSetup(() => useX(), { route })`**, which mounts it, awaits what it
  returns and resolves to `{ value, wrapper }`, or rejects with what it threw. A `useAsyncData`
  state awaits to Nuxt's bare state, dropping what the composable added to it, so wrap it:
  `async () => { const issues = useIssues(); await issues; return { issues }; }`.
- **Overlays render in a portal.** `UModal`, `USlideover` and `UPopover` content is in
  `document.body`, not the wrapper. Open a popover through its model (`setValue(true, "open")`);
  opening on click is the library's job.
- **A page with a route-leave guard mounts through `<NuxtPage>`** at its `route`, since
  `onBeforeRouteLeave` only registers inside the router view. Assert where navigation lands with
  `vi.waitFor`, since the destination page loads lazily.
  [`settings.spec.ts`](../../../apps/developer-portal/layers/workflows/app/pages/workflows/%5Bid%5D/settings.spec.ts)
  is the example.

## E2E

| Need | Use |
| --- | --- |
| Name a control | `getByRole("button", { name: t("newsletterForm.submit") })`, with `t` from the app's `e2e/copy.ts` — it throws on a missing key, so the spec survives a reword but not a lost key |
| WCAG 2.1 AA | `expect(await axeViolations(page)).toEqual([])` from `@joinery/configs/playwright/utils/a11y` |
| No bare message keys | `rawKeysIn(text, MESSAGES)` from `@joinery/configs/playwright/utils/i18n`; huella-legal's `smoke.spec.ts` walks the main routes with it |

## Two specs pin invariants, not behaviour

- **`src/index.spec.ts`** lists the public API; add an export, add the line.
- **`core/ports/*Provider.spec.ts`** pins that `configProblems()` runs from the base constructor.

## Verify

Run the spec you touched with `pnpm exec vitest run <path>` from its project, and `pnpm check` once
before handing over. To check a spec earns its place, break the line it guards and watch it fail.
