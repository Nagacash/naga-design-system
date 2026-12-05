# Naga Example: Next.js (Dist)

Reference application for consuming **@nagadesign/core** as a pre-built dist package in a Next.js project.

No StyleX build plugin needed; Naga ships pre-compiled CSS and JS. This is the simplest way to get started.

## Setup Steps

### 1. Install dependencies

```bash
npm install @nagadesign/core @nagadesign/theme-neutral next react react-dom
npm install --save-dev @types/react @types/react-dom typescript
```

### 2. CSS imports

In `src/app/globals.css`, import the reset, component styles, and theme:

```css
@import '@nagadesign/core/reset.css';
@import '@nagadesign/core/naga.css';
@import '@nagadesign/theme-neutral/theme.css';
```

The CSS import order matters:

1. `reset.css`: baseline resets (`@layer reset`)
2. `naga.css`: all component styles (`@layer naga-base`)
3. `theme.css`: theme token overrides (`@layer naga-theme`)

Import the CSS file in your root layout:

```tsx
import './globals.css';
```

### 3. Theme + Link provider (client boundary)

```tsx
// src/app/providers.tsx
'use client';
import Link from 'next/link';
import {Theme} from '@nagadesign/core/theme';
import {LinkProvider} from '@nagadesign/core/Link';
import {neutralTheme} from '@nagadesign/theme-neutral/built';

export function Providers({children}) {
  return (
    <Theme theme={neutralTheme}>
      <LinkProvider component={Link}>{children}</LinkProvider>
    </Theme>
  );
}
```

`LinkProvider` wires up Next.js client-side navigation for all Naga link-based components (Link, Button with href, TopNav, SideNav, Breadcrumbs, TabList).

### 4. Next.js config (webpack builds)

```js
// next.config.mjs
const nextConfig = {
  experimental: {
    optimizePackageImports: ['@nagadesign/core'],
  },
};

export default nextConfig;
```

With webpack (`next build --webpack`), a Server Component that imports from the package root would otherwise ship every client component; this keeps first load to what the page uses. In Server Components, also import from the component's own entry, such as `@nagadesign/core/Button`. Turbopack needs no change.

## Gotchas

| Issue                         | Symptom                                     | Fix                                         |
| ----------------------------- | ------------------------------------------- | ------------------------------------------- |
| Wrong CSS import order        | Missing theme tokens or broken layers       | Import reset → naga → theme in that order |
| No `'use client'` on provider | Server component error from `createContext` | Mark the provider file with `'use client'`  |

## Testing outside the monorepo

This example lives in the Naga monorepo for convenience, but it should be representative of a real app consuming `@nagadesign/core` from npm. Monorepo workspace resolution can silently bypass issues that external consumers hit.

**Before merging changes to this example, test it as an external consumer.** See the [Testing Example Apps](https://github.com/Nagacash/naga-design-system/wiki/Testing-Example-Apps) wiki page for the full procedure.

## Related

- [Issue #145: Add example-nextjs project](https://github.com/Nagacash/naga-design-system/issues/145)
- [Naga + Tailwind example](../example-nextjs-tailwind/): same dist approach with Tailwind for custom layout styles
