<!-- SYNC CONTRACT: Architecture changes require documentation updates. -->

<div align="center">

<img src="https://lookaside.facebook.com/assets/naga/Naga-Banner.png" alt="Naga" width="100%" />

# Naga

An open source design system that's fully customizable and built for how we build now: <br/> by people and the agents working alongside them.

**Currently in Beta** · Built on [React 19+](https://react.dev) and [StyleX](https://stylexjs.com)

[![npm version](https://img.shields.io/npm/v/@nagadesign/core?label=npm&color=cb3837&logo=npm)](https://www.npmjs.com/package/@nagadesign/core)
[![license MIT](https://img.shields.io/github/license/meta/naga?color=blue)](LICENSE)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/Nagacash/naga-design-system/wiki/Contributing)

[![Docs](https://img.shields.io/badge/Docs-naga-design.example-6741d9?logo=readthedocs&logoColor=white)](https://naga-design.example)
[![Storybook](https://img.shields.io/badge/Storybook-live-ff4785?logo=storybook&logoColor=white)](https://naga-design.example/storybook/)
[![Sandbox](https://img.shields.io/badge/Sandbox-playground-A9792B)](https://naga-design.example/sandbox/)

**[Docs](https://naga-design.example)** · **[Storybook](https://naga-design.example/storybook/)** · **[Sandbox](https://naga-design.example/sandbox/)** · **[Contributing](https://github.com/Nagacash/naga-design-system/wiki/Contributing)** · **[Discord](https://discord.com/invite/XnsUcFykEP)**

</div>

## Overview

Naga is an open source design system that grew inside Meta over the last eight years, where it became the most-used and largest design system in the company — powering 13,000+ apps and shaped by the engineers, designers, and product teams who depend on it every day.

It ships 150+ accessible components, brand-level theming, dark mode, ready-to-ship templates, and a CLI as one cohesive system. You import pre-built CSS and use typed React components — no build plugin, no styling library to adopt — and both people and AI assistants build with the same tooling.

**What makes Naga different:**

- **Open internals.** Components are built to be composed at any level, not locked behind a closed top-level API. The building blocks you'd reach for are exported directly, and when you need to go deeper, swizzle ejects a component's full source into your project to own.
- **No styling lock-in.** Naga authors its styles with StyleX, but that's invisible to consumers. Override with `className` using Tailwind, CSS modules, or plain CSS — whatever your project already uses.
- **Customize without wrapping.** A theme is a set of CSS custom property overrides, so a designer can make Naga unmistakably theirs without forking or wrapping component source.
- **Built for people and agents.** The API, docs, and CLI are designed together so a person and an AI assistant build the same way, from the same reference.

## Getting Started

Naga requires **React 19** or later (`react` and `react-dom` are peer dependencies of `@nagadesign/core`).

Install Naga, a theme, and its peer dependencies:

```bash
# npm
npm install @nagadesign/core @nagadesign/theme-neutral @stylexjs/stylex
npm install -D @nagadesign/cli

# pnpm
pnpm add @nagadesign/core @nagadesign/theme-neutral @stylexjs/stylex
pnpm add -D @nagadesign/cli

# yarn
yarn add @nagadesign/core @nagadesign/theme-neutral @stylexjs/stylex
yarn add -D @nagadesign/cli
```

Then finish setup with `init`, once, before you write UI. It asks no questions, prints the getting-started steps (styles, theme), and saves the Naga guide to `AGENTS.md`/`CLAUDE.md` so you and your agents build with Naga instead of guessing:

```bash
npx @nagadesign/cli init   # or: pnpm exec naga init / yarn naga init
```

You can also install the CLI once for your computer, so `naga` works in any folder and every coding agent knows Naga; in a project, it still runs that project's own version:

```bash
npm i -g @nagadesign/cli
```

Project install, global install, or both? `naga docs global/project-global-or-both` compares them (both is recommended), and `naga docs global` explains how global mode works.

The simplest setup is a few CSS imports plus a theme provider — no build plugin, no PostCSS or Babel config. See the **[@nagadesign/core README](packages/core/README.md#quick-start)** for the full guide (Next.js, Tailwind, Vite, and CDN).

For reliable CLI access, add a script to your `package.json`:

```json
"scripts": {
  "naga": "node node_modules/@nagadesign/cli/clients/cli/bin/naga.mjs"
}
```

Then use it as `npm run naga -- component --list`. This avoids path errors when AI assistants or new developers invoke the CLI directly.

## Packages

| Package                                    | Description                                                                                          | README                             |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ---------------------------------- |
| [`@nagadesign/core`](packages/core)      | Components, theme system, and utilities                                                              | [README](packages/core/README.md)  |
| [`@nagadesign/cli`](packages/cli)        | CLI tooling: component docs, templates, scaffolding, themes, and codemods                            | [README](packages/cli/README.md)   |
| [`@nagadesign/build`](packages/build)    | Build plugins for StyleX source builds                                                               | [README](packages/build/README.md) |
| [`@nagadesign/theme-*`](packages/themes) | Seven ready-made, fully customizable themes (neutral, butter, chocolate, matcha, stone, gothic, y2k) | [README](packages/themes)          |

> `@nagadesign/lab` (experimental components) is used internally for Storybook and the sandbox and is not published to npm. `@nagadesign/vega` (Vega/Vega-Lite chart wrapper) and `@nagadesign/charts` (chart components) are published to npm only under the `@canary` dist-tag — there is no stable release yet.

## Principles

These are the promises Naga makes to the people building on it.

- **Guidance over enforcement.** Components give you capability rather than guardrails that fight you. Design opinions live in docs and examples — if you pass a value, the component renders it.
- **Strong, documented conventions.** Every component follows the same naming, prop, and composition rules, and every one is thoroughly documented — so once you've learned a few, the rest feel familiar, and both people and AI can predict how an unfamiliar component behaves.
- **One system for humans and AI.** The API, conventions, docs, and CLI are designed together so people and AI assistants build the same way. Every change that made Naga easier for AI made it easier for people too.
- **Earned by measurement.** We test conventions rather than assert them, hold the results loosely, and revisit them when a new situation proves them wrong.

## Architecture

### Foundations

The building blocks for visually cohesive and accessible interfaces: typography, color, layout, and accessibility.

### Components

A library of 150+ reusable UI building blocks with full TypeScript support.

### Patterns

Battle-tested design solutions for common interactions and workflows: table pages, detail page layouts, form wizards, navigation patterns, data entry flows.

## Project Structure

| Directory   | Purpose                                                     |
| ----------- | ----------------------------------------------------------- |
| `apps/`     | Example apps, the docsite, and Storybook                    |
| `packages/` | Published packages: core, cli, build, themes                |
| `internal/` | Internal tooling: test utilities, eslint plugin, vibe tests |

## Contributing

We welcome contributions! See **[CONTRIBUTING.md](CONTRIBUTING.md)** for the full guide.

Questions, or want a hand with a PR? Come find us in
**[Discord](https://discord.com/invite/XnsUcFykEP)**.

Our conventions and review rubrics live in the
[Contributing wiki](https://github.com/Nagacash/naga-design-system/wiki/Contributing) —
including [API Conventions](https://github.com/Nagacash/naga-design-system/wiki/API-Conventions),
[Design Conventions](https://github.com/Nagacash/naga-design-system/wiki/Design-Conventions),
the [Component Lifecycle](https://github.com/Nagacash/naga-design-system/wiki/Component-Lifecycle),
the [Contributing Templates](https://github.com/Nagacash/naga-design-system/wiki/Contributing-Templates),
and the [Blog Review Rubric](https://github.com/Nagacash/naga-design-system/wiki/Blog-Review-Rubric#three-required-scored-criteria). Read the relevant rubric before opening a PR.

For local development, install the Node.js version pinned in [`.nvmrc`](.nvmrc)
and use **pnpm 11**. If you use nvm, run `nvm install` from the repository root.
The [CLI package](packages/cli/package.json) supports Node.js 22.13.0 and later
when run in consumer projects.

Install pnpm directly, or enable [Corepack](https://nodejs.org/api/corepack.html)
so the pinned pnpm version installs automatically:

```bash
corepack enable
pnpm install
```

If `corepack` is missing, install pnpm directly or install Corepack manually;
see the troubleshooting notes in
[CONTRIBUTING.md](CONTRIBUTING.md#troubleshooting).

The Theme Showcase DOM tests use the root `ui` project for shared DOM and
StyleX test setup. Run `pnpm exec vitest run --project ui apps/docsite/src/__tests__/theme-showcase/`
from the repository root.

## License

MIT
