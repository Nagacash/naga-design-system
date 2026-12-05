# Naga Example: Next.js (Source Build)

Reference application for compiling **@nagadesign/core** from raw TypeScript + StyleX source alongside product code. Uses `@nagadesign/build` for independent CSS layer separation.

> **Runs on webpack, not Turbopack.** The source build configures resolution through
> `nextConfig.webpack`, which Turbopack never calls — under Turbopack the app loads
> `dist` while PostCSS compiles the library from `source`, and the page renders unstyled
> without erroring.
>
> This example pins Next 16 and explicitly passes `--webpack` to `next dev` and
> `next build`. Next 16 defaults to Turbopack, but this source build requires
> webpack because `nextConfig.webpack` sets its source-resolution conditions.

## Why source build?

|               | Source build                                       | Dist build                   |
| ------------- | -------------------------------------------------- | ---------------------------- |
| CSS output    | Only styles for components you import (~22KB)      | All component styles (~77KB) |
| Layer control | Full: reset < naga-base < naga-theme < product | Basic: import order          |
| Build time    | Slower (compiles Naga source through Babel)      | Fast (pre-built CSS)         |
| Setup         | More config (babel + postcss + next.config)        | Minimal (CSS imports)        |

## How it works

`@nagadesign/build` provides two plugins that work together:

1. **`@nagadesign/build/babel`**: wraps the StyleX babel plugin, routing Naga library files to `naga` class prefix and product files to default `x` prefix
2. **`@nagadesign/build/postcss`**: compiles StyleX CSS in two passes with different prefixes, wrapping each in its own `@layer`

This creates completely independent class namespaces:

- `.naga78zum5 { display: flex }` in `@layer naga-base`
- `.x78zum5 { display: flex }` in `@layer product`

Theme sits between them in `@layer naga-theme`, so:

- Theme overrides library defaults ✓
- Product overrides theme when needed ✓
- No `!important` needed ✓

## Setup

### 1. Install

```bash
npm install @stylexjs/stylex @nagadesign/core @nagadesign/theme-neutral next react react-dom
npm install -D @nagadesign/build @stylexjs/babel-plugin @babel/core autoprefixer typescript
```

### 2. babel.config.js

```js
const path = require('path');

module.exports = {
  presets: ['next/babel'],
  plugins: [
    [
      '@nagadesign/build/babel',
      {
        dev: process.env.NODE_ENV !== 'production',
        runtimeInjection: false,
        enableInlinedConditionalMerge: true,
        treeshakeCompensation: true,
        aliases: {
          '@nagadesign/core/*': [
            path.join(__dirname, 'node_modules/@nagadesign/core/*'),
          ],
          '@nagadesign/core': [
            path.join(__dirname, 'node_modules/@nagadesign/core'),
          ],
        },
        unstable_moduleResolution: {type: 'commonJS'},
      },
    ],
  ],
};
```

### 3. postcss.config.js

```js
const path = require('path');

module.exports = {
  plugins: {
    '@nagadesign/build/postcss': {
      appDir: 'src',
      babelPlugins: [
        [
          '@stylexjs/babel-plugin',
          {
            dev: process.env.NODE_ENV !== 'production',
            runtimeInjection: false,
            enableInlinedConditionalMerge: true,
            treeshakeCompensation: true,
            aliases: {
              '@nagadesign/core/*': [
                path.join(__dirname, 'node_modules/@nagadesign/core/*'),
              ],
              '@nagadesign/core': [
                path.join(__dirname, 'node_modules/@nagadesign/core'),
              ],
            },
            unstable_moduleResolution: {type: 'commonJS'},
          },
        ],
      ],
    },
    autoprefixer: {},
  },
};
```

### 4. next.config.mjs

```js
const nextConfig = {
  transpilePackages: ['@nagadesign/core', '@nagadesign/theme-neutral'],
  webpack: config => {
    config.resolve.conditionNames = ['source', 'import', 'require', 'default'];
    return config;
  },
};

export default nextConfig;
```

### 5. CSS files

`src/app/layers.css` must be a separate file (webpack hoists `@import` content):

```css
@layer reset, naga-base, naga-theme, product;
```

`src/app/globals.css`:

```css
@import './layers.css';
@import '@nagadesign/core/reset.css';
@import '@nagadesign/theme-neutral/theme.css';

@stylex;
```

## Layer Demo

This example includes a visual demo showing:

1. **naga-base**: default Naga component styles
2. **naga-theme**: theme overrides (secondary button background)
3. **product**: app overrides (pill shape, green background, full-width)
4. **Class prefix verification**: Naga components use `naga` prefix, product uses `x`

Open devtools → CSS layers panel to see the separation.

## Gotchas

| Issue                    | Symptom                                      | Fix                                                                |
| ------------------------ | -------------------------------------------- | ------------------------------------------------------------------ |
| Missing `conditionNames` | Naga resolves to dist (no `naga` prefix) | Add `['source', 'import', 'require', 'default']` to webpack config |
| Missing `aliases`        | `defineVars` resolution fails                | Add aliases for `@nagadesign/core` and `@nagadesign/core/*`    |
| `layers.css` inline      | Layer order ignored                          | Keep as separate file (webpack hoists `@import`)                   |
| Missing `browserslist`   | `light-dark()` gets lowered                  | Add `["last 1 Chrome version"]`                                    |

## Related

- [Plain dist example](../example-nextjs/): simplest setup
- [Dist + Tailwind](../example-nextjs-tailwind/): Tailwind for layout
- [Dist + StyleX](../example-nextjs-stylex/): StyleX for product only
- [`@nagadesign/build`](../../packages/build/): the build plugin source
