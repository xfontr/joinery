<h1 align="center">🪵 Joinery</h1>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/xfontr/joinery/master/docs/images/joinery-mark-dark.svg">
    <img src="https://raw.githubusercontent.com/xfontr/joinery/master/docs/images/joinery-mark-light.svg" alt="" width="120" height="120">
  </picture>
</p>

<p align="center"><em>Webs, las herramientas detrás de ellas y cada decisión, por escrito.</em></p>

<p align="center">
  <a href="https://github.com/xfontr/joinery/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/xfontr/joinery/ci.yml?branch=master&label=CI" alt="CI"></a>
  <a href="https://sonarcloud.io/summary/new_code?id=xfontr_joinery"><img src="https://img.shields.io/sonar/quality_gate/xfontr_joinery?server=https%3A%2F%2Fsonarcloud.io&label=quality%20gate" alt="Quality gate"></a>
  <a href="https://scorecard.dev/viewer/?uri=github.com/xfontr/joinery"><img src="https://img.shields.io/ossf-scorecard/github.com/xfontr/joinery?label=openssf%20scorecard" alt="OpenSSF Scorecard"></a>
  <a href="https://github.com/xfontr/joinery/blob/master/LICENSE"><img src="https://img.shields.io/github/license/xfontr/joinery" alt="License"></a>
  <a href="https://xifre.dev/portal/"><img src="https://img.shields.io/badge/docs-portal%20de%20desarrollo-f08a5d" alt="Portal de desarrollo"></a>
</p>

<p align="center">
  <a href="https://github.com/xfontr/joinery/blob/master/README.md">English</a> · <strong>Español</strong>
</p>

Un monorepo pnpm + Nx de Xifré Font: webs en Nuxt para pequeñas publicaciones y despachos, los
paquetes compartidos sobre los que se construyen y las herramientas que las mantienen coherentes. El
[portal de desarrollo](https://xifre.dev/portal/) es la forma más cómoda de recorrerlo.

| Para empezar | Por qué |
| --- | --- |
| [`apps/huella-legal`](./apps/huella-legal/README.md) | El producto principal: una revista jurídica en WordPress reconstruida en Nuxt 4 |
| [`@joinery/configs`](./packages/configs/README.md) | Los presets compartidos y las reglas de ESLint propias que corre cada proyecto |
| [Fronteras](./docs/concepts/boundaries.md) | De qué puede depender cada proyecto, comprobado en el lint |
| [0028](./docs/decisions/0028-huella-legal-urls-and-cutover.md), [0033](./docs/decisions/0033-huella-legal-hybrid-prerender.md) | Dos decisiones: que las URL antiguas sigan funcionando y qué se prerenderiza |

## Estructura

| Carpeta | Qué contiene |
| --- | --- |
| `packages/*` | Código compartido, y lo único que versiona `nx release` |
| `apps/*` | Los productos |
| `infrastructure/*` | Todo lo demás: servicios a los que llaman las apps por red y herramientas del repo |

El [árbol completo](./README.md#workspace-layout), con una línea por proyecto, está en el README en
inglés y se genera desde cada `package.json`.

| Si buscas | Ve a |
| --- | --- |
| Cualquier cosa de un proyecto | Su propio `README.md` |
| Cada comando, hook, workflow y skill | [`docs/FEATURES.md`](./docs/FEATURES.md) |
| Conceptos y guías comunes | [`docs/concepts/`](./docs/concepts/README.md), [`docs/guides/`](./docs/guides/README.md); empieza por la [primera hora](./docs/guides/first-hour.md) |
| De qué puede depender cada proyecto | [`docs/concepts/boundaries.md`](./docs/concepts/boundaries.md) |
| Por qué algo es como es | [`docs/decisions/`](./docs/decisions/README.md) |
| Cómo saca una versión `release.yml` | [`docs/concepts/versioning.md`](./docs/concepts/versioning.md) |
| Problemas conocidos por proyecto | [`docs/audits/`](./docs/audits/README.md) |
| Ficheros que leen y escriben las herramientas | [`data/`](./data/README.md) |

La documentación del repo está en inglés; este README es la puerta de entrada en español.

## Primeros pasos

Necesitas la versión de Node de `.nvmrc` y pnpm (la versión está fijada en `packageManager`, en
`package.json`).

```sh
pnpm install
pnpm quick-start                        # hooks, ficheros .env, cobertura y snapshot del portal
pnpm dev                                # elige un proyecto y arráncalo
```

Sin `pnpm quick-start` los [hooks de git](./CONTRIBUTING.md#git-conventions) no se instalan: aquí
los scripts de ciclo de vida están prohibidos, así que Husky no puede instalarse solo.
[`change-lifecycle.md`](./docs/guides/change-lifecycle.md) explica qué hacen `commit-msg`,
`pre-commit`, `pre-push`, `post-checkout` y `post-merge`.

`lint`, `typecheck`, `test` y `build` corren solo sobre los proyectos **afectados** (cambiados desde
`master`), igual que en CI. Para todos, `pnpm exec nx run-many -t <target>`.

| Comando | Qué hace |
| --- | --- |
| `pnpm quick-start` | Instala los hooks de git, crea los `.env`, recoge la cobertura y refresca el snapshot del portal |
| `pnpm dev` | Elige un proyecto y lo arranca (`pnpm dev <nombre>` se salta el selector). En un clon nuevo, instala antes |
| `pnpm lint` | Lint de los proyectos afectados |
| `pnpm typecheck` | Comprobación de tipos de los proyectos afectados |
| `pnpm test` | Tests de los proyectos afectados |
| `pnpm check` | Lint, tipos y tests de los afectados con los fallos en línea, y después `docs:map --check` e `invariants:check` |
| `pnpm test:coverage` | **Todo el workspace** con cobertura, unida en [`coverage/index.html`](./infrastructure/scripts/src/coverage-report/README.md) |
| `pnpm build` | Build de los proyectos afectados |
| `pnpm graph` | Abre el grafo de proyectos de Nx |
| `pnpm docs:map` | Regenera [`docs/FEATURES.md`](./docs/FEATURES.md) y las tablas generadas; `--check` comprueba que están al día |
| `pnpm new:app` | Crea una app de Nuxt de un tipo (`site`, `static`, `tool`); [su README](./infrastructure/scripts/src/new-app/README.md) tiene las opciones |
| `pnpm release:dry` | Previsualiza una release (versiones y changelogs) |

## Soporte y contribuciones

[Reportar un bug o pedir una mejora](https://github.com/xfontr/joinery/issues/new/choose) ·
[Guía de contribución](./CONTRIBUTING.md) · [Código de conducta](./CODE_OF_CONDUCT.md) ·
[Política de seguridad](./SECURITY.md)

Joinery tiene [licencia ISC](./LICENSE).
