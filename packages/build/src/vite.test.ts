// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file vite.test.ts
 * @description Verifies CSS layer-order injection in the Naga Vite plugin.
 *   The library layer name is configurable (default `naga-base`); the
 *   theme layer name is fixed at `naga-theme`.
 */

import {describe, it, expect, beforeAll, afterAll, vi} from 'vitest';
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import stylex from '@stylexjs/unplugin';
import {nagaStylex, LIGHTNINGCSS_TARGETS} from './vite';
import {undefinedGeneratedVariables} from './undefinedVariables';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function getInjectedConfig(rootDir: string): any {
  const plugins = nagaStylex({rootDir});
  const configPlugin = plugins.find(p => p.name === 'naga-config');
  expect(configPlugin, 'naga-config plugin should exist').toBeTruthy();
  const config = (configPlugin as any).config;
  return typeof config === 'function' ? config() : config.handler();
}

function applyAlias(aliases: any[], id: string): string {
  for (const alias of aliases) {
    if (
      (typeof alias.find === 'string' && id.startsWith(alias.find)) ||
      (alias.find instanceof RegExp && alias.find.test(id))
    ) {
      return id.replace(alias.find, alias.replacement);
    }
  }
  return id;
}

/** Pull the injected `@layer ...;` order statement out of the plugin set. */
function getLayerOrder(plugins: ReturnType<typeof nagaStylex>): string {
  const layerPlugin = plugins.find(p => p.name === 'naga-css-layer-order');
  expect(
    layerPlugin,
    'naga-css-layer-order plugin should exist',
  ).toBeTruthy();
  const transform = (layerPlugin as any).transformIndexHtml;
  const tags =
    typeof transform === 'function' ? transform() : transform.handler();
  const styleTag = tags.find((t: any) => t.tag === 'style');
  expect(styleTag, 'a <style> tag should be injected').toBeTruthy();
  return styleTag.children as string;
}

describe('nagaStylex layer order (modern API)', () => {
  it('uses the naga-* layer names (theme layer is naga-theme)', () => {
    const order = getLayerOrder(nagaStylex());
    expect(order).toBe('@layer reset, naga-base, naga-theme, product;');
  });

  it('honors configured library and product layer names', () => {
    const order = getLayerOrder(
      nagaStylex({layers: {library: 'custom-base', product: 'app'}}),
    );
    // The theme layer stays naga-theme regardless of other layer config.
    expect(order).toBe('@layer reset, custom-base, naga-theme, app;');
  });
});

describe('nagaStylex layer order (legacy API)', () => {
  it('uses the naga-* layer names (theme layer is naga-theme)', () => {
    const order = getLayerOrder(nagaStylex({stylexOptions: {}}));
    expect(order).toBe('@layer reset, naga-base, naga-theme, product;');
  });
});

describe('nagaStylex Lightning CSS defaults (modern API)', () => {
  type StylexOptions = {
    lightningcssOptions: {
      targets: Record<string, number>;
      drafts?: {nesting: boolean};
    };
  };

  function getStylexOptions(
    options: Parameters<typeof nagaStylex>[0] = {},
  ): StylexOptions {
    const vite = vi.spyOn(stylex, 'vite');
    try {
      nagaStylex(options);
      return vite.mock.calls.at(-1)?.[0] as StylexOptions;
    } finally {
      vite.mockRestore();
    }
  }

  it('preserves native light-dark() at the supported browser floor', () => {
    expect(getStylexOptions().lightningcssOptions.targets).toEqual(
      LIGHTNINGCSS_TARGETS,
    );
  });

  it('keeps the floor when a consumer supplies another Lightning CSS option', () => {
    const options = getStylexOptions({
      stylexOverrides: {lightningcssOptions: {drafts: {nesting: true}}},
    }).lightningcssOptions;

    expect(options).toEqual({
      targets: LIGHTNINGCSS_TARGETS,
      drafts: {nesting: true},
    });
  });
});

/**
 * A production build had no equivalent of the dev server's split-layer plugin,
 * so StyleX's `@layer priorityN` blocks sat outside the declared order and
 * outranked `naga-theme` — every component override a theme set was dropped.
 * The first fix WRAPPED those blocks in the library layer instead of splitting
 * them, which fixed the theme and broke the app: product StyleX landed below
 * `naga-theme` too, so a theme could silently restyle code it does not own.
 *
 * These pin the plugin's wiring. That the partition is right in a real build is
 * vite.build.test.ts, and what it means for the cascade is
 * .github/scripts/theme-layer-cascade.js — unit tests over this hook passed
 * throughout both bugs.
 */
describe('nagaStylex build-time layer split', () => {
  const find = (plugins: ReturnType<typeof nagaStylex>) =>
    plugins.find(p => p.name === 'naga-build-layer-split');

  it('is present on both the modern and the legacy API', () => {
    expect(find(nagaStylex())).toBeTruthy();
    expect(find(nagaStylex({stylexOptions: {}}))).toBeTruthy();
  });

  it('runs on a build only, after the StyleX plugin that emits the CSS', () => {
    const plugin = find(nagaStylex());
    expect(plugin?.apply).toBe('build');
    expect(plugin?.enforce).toBe('post');
  });

  // The dev middleware and the build hook read the same partition, so a build
  // that emits nothing is a build where StyleX collected nothing — never a
  // silent pass-through of unsplit CSS.
  it('does nothing when StyleX collected no rules', () => {
    const plugin = find(nagaStylex());
    const hook = (plugin as any).writeBundle;
    const fn = typeof hook === 'function' ? hook : hook.handler;
    const error = vi.fn();
    expect(() =>
      fn.call(
        {error},
        {dir: mkdtempSync(path.join(tmpdir(), 'naga-empty-'))},
      ),
    ).not.toThrow();
    expect(error).not.toHaveBeenCalled();
  });
});

describe('nagaStylex locale aliases', () => {
  it('routes generated and rich locale imports to their real package files', () => {
    const rootDir = path.join(tmpdir(), 'naga-vite-alias');
    const aliases = getInjectedConfig(rootDir).resolve.alias;
    const corePackage = path.join(rootDir, 'node_modules/@nagadesign/core');

    expect(
      applyAlias(aliases, '@nagadesign/core/locales/fr-FR.generated.js'),
    ).toBe(
      path.join(corePackage, 'src/i18n/generated-locales/fr-FR.generated.ts'),
    );
    expect(applyAlias(aliases, '@nagadesign/core/locales/fr-FR.json')).toBe(
      path.join(corePackage, 'locales/fr-FR.json'),
    );
    expect(applyAlias(aliases, '@nagadesign/core/Button')).toBe(
      path.join(corePackage, 'src/Button'),
    );
  });
});

describe('nagaStylex stylesheet subpaths', () => {
  let rootDir: string;
  let corePackage: string;

  beforeAll(() => {
    rootDir = mkdtempSync(path.join(tmpdir(), 'naga-vite-sheets-'));
    corePackage = path.join(rootDir, 'node_modules/@nagadesign/core');
    mkdirSync(corePackage, {recursive: true});
    writeFileSync(
      path.join(corePackage, 'package.json'),
      JSON.stringify({
        name: '@nagadesign/core',
        exports: {
          '.': './src/index.ts',
          './reset.css': {
            types: './src/reset.css.d.ts',
            default: './src/reset.css',
          },
          './naga.css': {
            types: './src/naga.css.d.ts',
            default: './dist/naga.css',
          },
          './theme': './src/theme/index.ts',
        },
      }),
    );
  });

  afterAll(() => {
    rmSync(rootDir, {recursive: true, force: true});
  });

  it('resolves reset.css to its file in the source', () => {
    const aliases = getInjectedConfig(rootDir).resolve.alias;
    expect(applyAlias(aliases, '@nagadesign/core/reset.css')).toBe(
      path.join(corePackage, 'src/reset.css'),
    );
  });

  it('resolves the prebuilt stylesheet to an empty stylesheet, since StyleX compiles its rules', () => {
    const aliases = getInjectedConfig(rootDir).resolve.alias;
    const replaced = applyAlias(aliases, '@nagadesign/core/naga.css');
    expect(replaced).not.toContain(corePackage);
    expect(path.basename(replaced)).toBe('replaced-stylesheet.css');
    const css = readFileSync(replaced, 'utf8');
    expect(css.replace(/\/\*[\s\S]*?\*\//g, '').trim()).toBe('');
  });

  it('keeps every other subpath on the source alias', () => {
    const aliases = getInjectedConfig(rootDir).resolve.alias;
    expect(applyAlias(aliases, '@nagadesign/core/theme')).toBe(
      path.join(corePackage, 'src/theme'),
    );
    expect(applyAlias(aliases, '@nagadesign/core/Button')).toBe(
      path.join(corePackage, 'src/Button'),
    );
  });

  it('aliases only the prebuilt stylesheet, even when Core is not installed', () => {
    const aliases = getInjectedConfig(path.join(tmpdir(), 'naga-vite-none'))
      .resolve.alias;
    expect(
      aliases
        .filter(
          (a: any) => typeof a.find === 'string' && a.find.endsWith('.css'),
        )
        .map((a: any) => a.find),
    ).toEqual(['@nagadesign/core/naga.css']);
  });
});

describe('nagaStylex optimizeDeps package discovery', () => {
  let rootDir: string;

  beforeAll(() => {
    rootDir = mkdtempSync(path.join(tmpdir(), 'naga-vite-'));
    for (const pkg of ['core', 'icons', 'charts']) {
      mkdirSync(path.join(rootDir, 'node_modules', '@nagadesign', pkg), {
        recursive: true,
      });
    }
    mkdirSync(path.join(rootDir, 'node_modules', '@nagadesign', '.cache'), {
      recursive: true,
    });
  });

  afterAll(() => {
    rmSync(rootDir, {recursive: true, force: true});
  });

  function getExclude(rootDirOption: string): string[] {
    const plugins = nagaStylex({rootDir: rootDirOption});
    const configPlugin = plugins.find(p => p.name === 'naga-config');
    expect(configPlugin, 'naga-config plugin should exist').toBeTruthy();
    const config = (configPlugin as any).config;
    const result = typeof config === 'function' ? config() : config.handler();
    return result.optimizeDeps.exclude;
  }

  it('excludes every installed @nagadesign/* package, not just core', () => {
    expect(getExclude(rootDir).sort()).toEqual([
      '@nagadesign/charts',
      '@nagadesign/core',
      '@nagadesign/icons',
    ]);
  });

  it('falls back to @nagadesign/core when no packages are installed', () => {
    expect(getExclude(path.join(rootDir, 'does-not-exist'))).toEqual([
      '@nagadesign/core',
    ]);
  });

  // Vitest's module transform provides a working `require` even for dynamic
  // file-URL imports, so an in-process test cannot catch CJS-isms that only
  // break in the shipped ESM bundle. This test compiles vite.ts exactly like
  // build.mjs does, then runs the discovery in a child `node` process under
  // real ESM semantics (where `require` is undefined).
  it('still discovers packages in the compiled ESM bundle (dist contract)', async () => {
    const {buildSync} = await import('esbuild');
    const {execFileSync} = await import('node:child_process');
    // Emit next to src/ so the bundle's externals (vite, @stylexjs/*)
    // resolve against this package's node_modules; dist/ is gitignored.
    const outfile = path.join(__dirname, '..', 'dist', 'vite.test-esm.mjs');
    try {
      buildSync({
        entryPoints: [path.join(__dirname, 'vite.ts')],
        bundle: true,
        platform: 'node',
        format: 'esm',
        outfile,
        // SYNC: keep aligned with the external list in build.mjs
        external: [
          'vite',
          '@stylexjs/babel-plugin',
          '@stylexjs/unplugin',
          'path',
          'url',
          'node:fs',
          'node:path',
          'node:url',
        ],
      });
      // SYNC: the same path rewrites build.mjs applies to dist/vite.mjs.
      let bundled = readFileSync(outfile, 'utf8');
      for (const file of ['source-stylesheet.js', 'replaced-stylesheet.css']) {
        bundled = bundled.replaceAll(
          `resolve(__dirname, "${file}")`,
          `resolve(__dirname, "../src/${file}")`,
        );
      }
      writeFileSync(outfile, bundled);
      const script = [
        `const {nagaStylex} = await import(${JSON.stringify(pathToFileURL(outfile).href)});`,
        `const plugin = nagaStylex({rootDir: ${JSON.stringify(rootDir)}})`,
        `  .find(p => p.name === 'naga-config');`,
        `console.log(JSON.stringify(plugin.config().optimizeDeps.exclude));`,
      ].join('\n');
      const stdout = execFileSync(
        process.execPath,
        ['--input-type=module', '-e', script],
        {encoding: 'utf8'},
      );
      const exclude: string[] = JSON.parse(stdout.trim());
      expect(exclude.sort()).toEqual([
        '@nagadesign/charts',
        '@nagadesign/core',
        '@nagadesign/icons',
      ]);
    } finally {
      rmSync(outfile, {force: true});
    }
  });
});

describe('undefinedGeneratedVariables', () => {
  it('reports a generated variable that is read but never declared', () => {
    expect(
      undefinedGeneratedVariables(
        '.a{min-height:var(--naga1abc2)}.b{color:var(--x9zz9z, red)}',
        ['naga', 'x'],
      ),
    ).toEqual(['--naga1abc2', '--x9zz9z']);
  });

  it('accepts a variable declared anywhere in the stylesheet', () => {
    expect(
      undefinedGeneratedVariables(
        ':root{--naga1abc2:4px}.a{padding:var(--naga1abc2)}',
        ['naga', 'x'],
      ),
    ).toEqual([]);
  });

  it('ignores dynamic-style and component variables, which carry a dash', () => {
    expect(
      undefinedGeneratedVariables(
        '.a{width:var(--x-width)}.b{padding:var(--naga-card-padding,8px)}',
        ['naga', 'x'],
      ),
    ).toEqual([]);
  });

  it('counts a declaration in any other stylesheet the build emits', () => {
    expect(
      undefinedGeneratedVariables(
        '.a{padding:var(--xlarge)}',
        ['naga', 'x'],
        [':root{--xlarge:24px}'],
      ),
    ).toEqual([]);
  });

  it('reports only hash-shaped names: four to seven characters after the prefix', () => {
    expect(
      undefinedGeneratedVariables(
        '.a{margin:var(--xl)}.b{gap:var(--xs1)}.c{inset:var(--x1abc2de)}.d{top:var(--x1abc2def)}',
        ['naga', 'x'],
      ),
    ).toEqual(['--x1abc2de']);
  });

  it('checks only the prefixes it is given', () => {
    expect(
      undefinedGeneratedVariables('.a{color:var(--x1abc2)}', ['naga']),
    ).toEqual([]);
  });
});
