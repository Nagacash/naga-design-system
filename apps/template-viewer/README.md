<!-- Copyright (c) Meta Platforms, Inc. and affiliates. -->

# Template Viewer

A tiny Vite app that renders any template from `packages/cli/assets/templates` in the
browser. Replaces the heavier `apps/sandbox` for previewing templates.

## Usage

```bash
pnpm -F @nagadesign/template-viewer dev
```

Then open the path to a template directory as the URL, e.g.:

- http://localhost:5173/packages/cli/assets/templates/pages/ai-chat
- http://localhost:5173/packages/cli/assets/templates/blocks/components/Avatar

Opening `/` lists every available template.

## How it works

`src/App.tsx` globs every `.tsx` under `packages/cli/assets/templates`, matches the one
in the directory named by the URL path, and lazy-renders it inside `<Theme>`.
StyleX is compiled from `@nagadesign/core` source by `nagaStylex()` — no
codegen, no Babel/PostCSS/Next.js.

## Prerequisites

The `@nagadesign/build`, `@nagadesign/core`, and `@nagadesign/theme-neutral`
packages must be built once (they ship from `dist`):

```bash
pnpm -F @nagadesign/build build
pnpm -F @nagadesign/core build
pnpm -F @nagadesign/theme-neutral build
```
