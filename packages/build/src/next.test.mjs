// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file next.test.mjs
 * @description Verifies that `withNaga()` routes an app's own
 *   `@nagadesign/*` imports to the packages' `source` entries. The scoped
 *   module rule only governs requests issued from inside node_modules, so
 *   without the aliases an app resolves the library through `default` to dist
 *   and renders unstyled against source-compiled CSS.
 *
 *   Resolution is asserted through `enhanced-resolve` — the resolver webpack
 *   itself runs — because alias precedence is an ordering property of the
 *   resolver, not of the config object. Reading keys back out of
 *   `config.resolve.alias` cannot tell a winning entry from a shadowed one.
 */

import {describe, it, expect, beforeAll, afterAll, afterEach, vi} from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {withNaga} = require('./next.js');
const {configSchema} = require('next/dist/server/config-schema');
const {ResolverFactory, CachedInputFileSystem} = require('enhanced-resolve');

let appDir;

/** Files the fixture package needs on disk for the resolver to accept them. */
const CORE_FILES = [
  'src/index.ts',
  'src/AlertDialog/index.ts',
  'dist/index.js',
  'dist/AlertDialog/index.js',
];

/**
 * A consumer app with `@nagadesign/core` installed the way npm lays it out,
 * so the helper resolves real manifests rather than the workspace it lives in.
 */
beforeAll(() => {
  // Canonical, not the `mkdtemp` path: on macOS `os.tmpdir()` is under `/var`,
  // a symlink to `/private/var`, and the resolver reports the real path.
  appDir = fs.realpathSync(
    fs.mkdtempSync(path.join(os.tmpdir(), 'naga-next-')),
  );
  const coreDir = path.join(appDir, 'node_modules/@nagadesign/core');
  for (const file of CORE_FILES) {
    const target = path.join(coreDir, file);
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.writeFileSync(target, '');
  }
  fs.writeFileSync(
    path.join(coreDir, 'package.json'),
    JSON.stringify({
      name: '@nagadesign/core',
      exports: {
        '.': {
          source: './src/index.ts',
          default: './dist/index.js',
        },
        './AlertDialog': {
          source: './src/AlertDialog/index.ts',
          default: './dist/AlertDialog/index.js',
        },
        './reset.css': {default: './src/reset.css'},
        './generated/*': {source: './src/generated/*'},
      },
    }),
  );
  fs.mkdirSync(path.join(appDir, 'src'), {recursive: true});
  fs.writeFileSync(path.join(appDir, 'src/page.tsx'), '');
});

afterAll(() => {
  fs.rmSync(appDir, {recursive: true, force: true});
});

/** Run the helper's webpack hook the way Next.js does. */
function resolveConfig(nextConfig = {}, config = {resolve: {}}) {
  return withNaga(nextConfig).webpack(config, {dir: appDir});
}

/**
 * Resolve a request from the app's own source, through the resolver webpack
 * uses, under the config `withNaga()` produced.
 */
function resolveFromApp(request, callerResolve = {}) {
  const {resolve} = resolveConfig({}, {resolve: callerResolve});
  const resolver = ResolverFactory.createResolver({
    fileSystem: new CachedInputFileSystem(fs, 4000),
    extensions: ['.ts', '.tsx', '.js'],
    conditionNames: ['import', 'default'],
    alias: resolve.alias,
    useSyncFileSystemCalls: true,
  });
  return resolver.resolveSync({}, path.join(appDir, 'src'), request);
}

/**
 * The same, for an alias the caller contributes from its own `webpack` hook —
 * the composition path a Next config takes when it wraps `withNaga()`.
 */
function resolveFromAppWithHook(request, hookAlias) {
  const {resolve} = withNaga({
    webpack: cfg => {
      Object.assign(cfg.resolve.alias, hookAlias);
      return cfg;
    },
  }).webpack({resolve: {alias: {}}}, {dir: appDir});
  const resolver = ResolverFactory.createResolver({
    fileSystem: new CachedInputFileSystem(fs, 4000),
    extensions: ['.ts', '.tsx', '.js'],
    conditionNames: ['import', 'default'],
    alias: resolve.alias,
    useSyncFileSystemCalls: true,
  });
  return resolver.resolveSync({}, path.join(appDir, 'src'), request);
}

/** The installed fixture's absolute path for one of its files. */
function corePath(...segments) {
  return path.join(appDir, 'node_modules/@nagadesign/core', ...segments);
}

describe('withNaga', () => {
  // Every case in this block is a config that resolves successfully, so none of
  // them may warn. Asserting it here rather than per-test means a future
  // coverage check that misreads a working alias — as one did for wildcards —
  // fails the suite instead of quietly logging into it.
  let warned;
  beforeEach(() => {
    warned = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    expect(warned).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('resolves the package root to its source entry', () => {
    expect(resolveFromApp('@nagadesign/core')).toBe(corePath('src/index.ts'));
  });

  it('resolves documented subpath entry points, not just the root', () => {
    expect(resolveFromApp('@nagadesign/core/AlertDialog')).toBe(
      corePath('src/AlertDialog/index.ts'),
    );
  });

  it('lets a caller prefix alias win over the generated entries', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(custom, {recursive: true});
    fs.writeFileSync(path.join(custom, 'index.js'), '');

    expect(
      resolveFromApp('@nagadesign/core', {
        alias: {'@nagadesign/core': custom},
      }),
    ).toBe(path.join(custom, 'index.js'));
  });

  it('lets a caller prefix alias win for subpaths too', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(path.join(custom, 'AlertDialog'), {recursive: true});
    fs.writeFileSync(path.join(custom, 'AlertDialog/index.js'), '');

    expect(
      resolveFromApp('@nagadesign/core/AlertDialog', {
        alias: {'@nagadesign/core': custom},
      }),
    ).toBe(path.join(custom, 'AlertDialog/index.js'));
  });

  it('lets a caller wildcard alias win over the generated entries', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(custom, {recursive: true});
    fs.writeFileSync(path.join(custom, 'index.js'), '');

    expect(
      resolveFromApp('@nagadesign/core', {
        alias: {'@nagadesign/*': custom},
      }),
    ).toBe(path.join(custom, 'index.js'));
  });

  it('lets a caller wildcard alias win for subpaths too', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(path.join(custom, 'core/AlertDialog'), {recursive: true});
    fs.writeFileSync(path.join(custom, 'core/AlertDialog/index.js'), '');

    // A wildcard target substitutes the matched part, so the subpath survives;
    // a plain target collapses every request onto the one directory.
    expect(
      resolveFromApp('@nagadesign/core/AlertDialog', {
        alias: {'@nagadesign/*': path.join(custom, '*')},
      }),
    ).toBe(path.join(custom, 'core/AlertDialog/index.js'));
  });

  it('resolves through a symlinked app root', () => {
    const link = path.join(
      path.dirname(appDir),
      `${path.basename(appDir)}-link`,
    );
    try {
      fs.symlinkSync(appDir, link, 'dir');
    } catch {
      return;
    }
    const {resolve} = withNaga({}).webpack({resolve: {}}, {dir: link});
    const resolver = ResolverFactory.createResolver({
      fileSystem: new CachedInputFileSystem(fs, 4000),
      extensions: ['.ts', '.tsx', '.js'],
      conditionNames: ['import', 'default'],
      alias: resolve.alias,
      useSyncFileSystemCalls: true,
    });

    expect(
      resolver.resolveSync({}, path.join(link, 'src'), '@nagadesign/core'),
    ).toBe(corePath('src/index.ts'));

    fs.unlinkSync(link);
  });

  it('lets a caller exact alias win for the bare specifier', () => {
    const pinned = corePath('dist/index.js');

    expect(
      resolveFromApp('@nagadesign/core', {
        alias: {'@nagadesign/core$': pinned},
      }),
    ).toBe(pinned);
  });

  it('keeps the generated subpaths when the caller pins only the root', () => {
    expect(
      resolveFromApp('@nagadesign/core/AlertDialog', {
        alias: {'@nagadesign/core$': corePath('dist/index.js')},
      }),
    ).toBe(corePath('src/AlertDialog/index.ts'));
  });

  it('preserves an array-shaped caller alias', () => {
    const pinned = corePath('dist/index.js');
    const {resolve} = resolveConfig(
      {},
      {resolve: {alias: [{name: '@nagadesign/core', alias: pinned}]}},
    );

    expect(Array.isArray(resolve.alias)).toBe(true);
    expect(resolve.alias[0]).toEqual({
      name: '@nagadesign/core',
      alias: pinned,
    });
    expect(
      resolve.alias.some(
        entry => entry.name === '@nagadesign/core/AlertDialog',
      ),
    ).toBe(false);
  });

  it('skips export keys that ship no source condition', () => {
    const {resolve} = resolveConfig();

    expect(resolve.alias).not.toHaveProperty('@nagadesign/core/reset.css$');
  });

  it('skips wildcard subpaths, which an exact alias cannot express', () => {
    const {resolve} = resolveConfig();

    const wildcards = Object.keys(resolve.alias).filter(request =>
      request.includes('*'),
    );
    expect(wildcards).toEqual([]);
  });

  it('leaves non-naga requests to their normal resolution', () => {
    const {resolve} = resolveConfig();

    const foreign = Object.keys(resolve.alias).filter(
      request => !request.startsWith('@nagadesign/'),
    );
    expect(foreign).toEqual([]);
  });

  it('keeps the global conditions as Next resolved them', () => {
    const {resolve} = resolveConfig(
      {},
      {resolve: {conditionNames: ['import']}},
    );

    expect(resolve.conditionNames).toEqual(['import']);
  });

  it('still scopes the source condition to naga modules', () => {
    const {module: mod} = resolveConfig();

    expect(mod.rules[0].resolve.conditionNames).toEqual(['source', '...']);
    expect('@nagadesign/core'.match(mod.rules[0].test)).toBeNull();
    expect(
      '/app/node_modules/@nagadesign/core/src/index.ts'.match(
        mod.rules[0].test,
      ),
    ).not.toBeNull();
  });

  it('lets a prefix alias from the caller webpack hook win', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(path.join(custom, 'AlertDialog'), {recursive: true});
    fs.writeFileSync(path.join(custom, 'index.js'), '');
    fs.writeFileSync(path.join(custom, 'AlertDialog/index.js'), '');

    expect(
      resolveFromAppWithHook('@nagadesign/core', {
        '@nagadesign/core': custom,
      }),
    ).toBe(path.join(custom, 'index.js'));
    expect(
      resolveFromAppWithHook('@nagadesign/core/AlertDialog', {
        '@nagadesign/core': custom,
      }),
    ).toBe(path.join(custom, 'AlertDialog/index.js'));
  });

  it('lets a wildcard alias from the caller webpack hook win', () => {
    const custom = path.join(appDir, 'custom');
    fs.mkdirSync(path.join(custom, 'core/AlertDialog'), {recursive: true});
    fs.writeFileSync(path.join(custom, 'core/index.js'), '');
    fs.writeFileSync(path.join(custom, 'core/AlertDialog/index.js'), '');

    expect(
      resolveFromAppWithHook('@nagadesign/core', {
        '@nagadesign/*': path.join(custom, '*'),
      }),
    ).toBe(path.join(custom, 'core/index.js'));
    expect(
      resolveFromAppWithHook('@nagadesign/core/AlertDialog', {
        '@nagadesign/*': path.join(custom, '*'),
      }),
    ).toBe(path.join(custom, 'core/AlertDialog/index.js'));
  });

  it('lets an exact alias from the caller webpack hook win', () => {
    const pinned = corePath('dist/index.js');

    expect(
      resolveFromAppWithHook('@nagadesign/core', {
        '@nagadesign/core$': pinned,
      }),
    ).toBe(pinned);
  });

  it('still applies the generated entries the hook did not claim', () => {
    expect(
      resolveFromAppWithHook('@nagadesign/core', {'other-pkg': '/elsewhere'}),
    ).toBe(corePath('src/index.ts'));
  });

  it('tolerates a caller webpack hook that returns nothing', () => {
    const config = withNaga({webpack: () => {}}).webpack(
      {resolve: {alias: {}}},
      {dir: appDir},
    );

    expect(config.resolve.alias['@nagadesign/core$']).toBe(
      corePath('src/index.ts'),
    );
  });

  it('runs the caller webpack hook last', () => {
    const config = resolveConfig({
      webpack: cfg => ({...cfg, marker: true}),
    });

    expect(config.marker).toBe(true);
    expect(config.resolve.alias['@nagadesign/core$']).toBeDefined();
  });

  it('transpiles only Core and Lab under webpack: Rich Text and Charts keep their prebuilt stylesheets', () => {
    const {transpilePackages} = withNaga({transpilePackages: ['other']});
    expect(transpilePackages).toEqual([
      'other',
      '@nagadesign/core',
      '@nagadesign/theme-neutral',
      '@nagadesign/lab',
    ]);
  });
});

describe('withNaga under Turbopack', () => {
  const NAGA_FILE = 'node_modules/@nagadesign/core/src/Button/Button.tsx';

  beforeEach(() => {
    process.env.TURBOPACK = '1';
    vi.spyOn(process, 'cwd').mockReturnValue(appDir);
  });

  afterEach(() => {
    delete process.env.TURBOPACK;
    delete process.env.NAGA_BUILD_TURBOPACK;
    vi.restoreAllMocks();
  });

  /** Whether a rule's condition admits a project-relative path. */
  function admits(condition, file) {
    if (condition == null) return true;
    if (condition === 'foreign') return file.includes('node_modules/');
    if (condition.not) return !admits(condition.not, file);
    if (condition.all) return condition.all.every(c => admits(c, file));
    if (condition.path instanceof RegExp) return condition.path.test(file);
    return true;
  }

  it('routes each source entry point through a project-relative alias', () => {
    const {resolveAlias} = withNaga().turbopack;
    expect(resolveAlias).toEqual({
      '@nagadesign/core': './node_modules/@nagadesign/core/src/index.ts',
      '@nagadesign/core/AlertDialog':
        './node_modules/@nagadesign/core/src/AlertDialog/index.ts',
    });
  });

  it('lets a caller alias win, exact or wildcard', () => {
    const resolveAlias = {
      '@nagadesign/core': './mine.ts',
      '@nagadesign/core/*': './ours/*',
    };
    const config = withNaga({turbopack: {resolveAlias}});
    expect(config.turbopack.resolveAlias).toEqual(resolveAlias);
  });

  it('compiles Naga source with the prebuilt stylesheet options', () => {
    const [rule] = withNaga().turbopack.rules['*.{ts,tsx}'];
    expect(admits(rule.condition, NAGA_FILE)).toBe(true);
    expect(admits(rule.condition, 'src/app/page.tsx')).toBe(false);
    expect(rule.as).toBe('*');
    expect(rule.loaders).toHaveLength(1);
    const [{loader, options}] = rule.loaders;
    expect(loader).toBe(require.resolve('./turbopack-loader.js'));
    expect(options).toMatchObject({
      dev: false,
      runtimeInjection: false,
      genConditionalClasses: true,
      treeshakeCompensation: true,
    });
    // StyleX's default `x` prefix, the one the prebuilt stylesheets use.
    expect(options.classNamePrefix).toBeUndefined();
    // Turbopack only passes serializable loader options.
    expect(JSON.parse(JSON.stringify(options))).toEqual(options);
  });

  it('keeps every caller rule off Naga source, in every rule shape', () => {
    const appLoader = {loader: 'app-babel-loader', options: {prefix: 'p'}};
    const config = withNaga({
      turbopack: {
        rules: {
          '*.tsx': {loaders: [appLoader], as: '*'},
          '*.ts': {loaders: [appLoader], condition: {not: 'foreign'}},
          '*.mdx': ['a', {loaders: [appLoader]}, {type: 'raw'}, {loader: 'b'}],
          '*.svg': ['@svgr/webpack', 'svgo-loader'],
          '*.{ts,tsx}': {loaders: [appLoader]},
        },
      },
    });
    expect(configSchema.safeParse(config).success).toBe(true);
    const {rules} = config.turbopack;
    // Next.js makes each bare loader a rule of its own, run in list order.
    expect(rules['*.mdx'].map(r => r.loaders?.[0] ?? r.type)).toEqual([
      'a',
      appLoader,
      'raw',
      {loader: 'b'},
    ]);
    expect(rules['*.svg'].map(rule => rule.loaders)).toEqual([
      ['@svgr/webpack'],
      ['svgo-loader'],
    ]);
    // A caller rule under the key Naga uses keeps its place, ahead of ours.
    const [shared, ours] = rules['*.{ts,tsx}'];
    expect(ours.loaders[0].loader).toBe(
      require.resolve('./turbopack-loader.js'),
    );
    const callerRules = [
      shared,
      rules['*.tsx'],
      rules['*.ts'],
      ...rules['*.mdx'],
      ...rules['*.svg'],
    ];
    for (const rule of callerRules) {
      expect(admits(rule.condition, NAGA_FILE)).toBe(false);
      expect(admits(rule.condition, 'src/app/page.tsx')).toBe(true);
    }
    expect(rules['*.tsx']).toMatchObject({loaders: [appLoader], as: '*'});
    expect(rules['*.ts'].condition.all).toContainEqual({not: 'foreign'});
  });

  it('matches a workspace-linked package where it really lives', () => {
    // Turbopack matches resolved paths, relative to a root that holds both.
    const workspace = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-linked-')),
    );
    const core = path.join(workspace, 'packages/core');
    const web = path.join(workspace, 'apps/web');
    fs.mkdirSync(path.join(core, 'src'), {recursive: true});
    fs.writeFileSync(path.join(core, 'src/index.ts'), '');
    fs.writeFileSync(
      path.join(core, 'package.json'),
      JSON.stringify({exports: {'.': {source: './src/index.ts'}}}),
    );
    fs.mkdirSync(path.join(web, 'node_modules/@nagadesign'), {
      recursive: true,
    });
    fs.symlinkSync(core, path.join(web, 'node_modules/@nagadesign/core'));
    process.cwd.mockReturnValue(web);
    try {
      const {rules} = withNaga({
        turbopack: {rules: {'*.tsx': ['app-loader']}},
      }).turbopack;
      const [naga] = rules['*.{ts,tsx}'];
      for (const file of [
        'packages/core/src/A.tsx',
        'x/packages/core/src/A.tsx',
      ]) {
        expect(admits(naga.condition, file)).toBe(true);
        expect(admits(rules['*.tsx'][0].condition, file)).toBe(false);
      }
      expect(admits(naga.condition, 'apps/web/src/page.tsx')).toBe(false);
    } finally {
      fs.rmSync(workspace, {recursive: true, force: true});
    }
  });

  it("makes the webpack setup's PostCSS plugin refuse to run beside it", async () => {
    const [run] = require('./index.js')({cwd: appDir}).plugins;
    const css = () => run({walkAtRules() {}}, {opts: {}});
    // Alone under Turbopack it runs, as on main.
    await expect(css()).resolves.toBeUndefined();
    withNaga();
    await expect(css()).rejects.toThrow(/next\/postcss/);
    // Under webpack Next.js leaves TURBOPACK unset.
    delete process.env.TURBOPACK;
    await expect(css()).resolves.toBeUndefined();
  });

  it('finds the project from its next.config when run from elsewhere', () => {
    // `next build <dir>` loads <dir>/next.config.js and keeps the caller's cwd.
    process.cwd.mockReturnValue(path.dirname(appDir));
    const config = path.join(appDir, 'next.config.js');
    const helper = JSON.stringify(require.resolve('./next.js'));
    fs.writeFileSync(
      config,
      `module.exports = require(${helper}).withNaga();`,
    );
    try {
      expect(require(config).turbopack.resolveAlias).toHaveProperty(
        '@nagadesign/core',
        './node_modules/@nagadesign/core/src/index.ts',
      );
    } finally {
      fs.rmSync(config);
    }
  });

  it('keeps the working directory when the config it loads sits above it', () => {
    // A config the app imports from an ancestor, such as a shared one in a
    // monorepo. Next.js runs in the app, which holds the packages.
    const workspace = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-shared-')),
    );
    const app = path.join(workspace, 'app');
    fs.cpSync(
      path.join(appDir, 'node_modules'),
      path.join(app, 'node_modules'),
      {
        recursive: true,
      },
    );
    const config = path.join(workspace, 'next.config.js');
    const helper = JSON.stringify(require.resolve('./next.js'));
    fs.writeFileSync(
      config,
      `module.exports = require(${helper}).withNaga();`,
    );
    process.cwd.mockReturnValue(app);
    try {
      expect(require(config).turbopack.resolveAlias).toHaveProperty(
        '@nagadesign/core',
        './node_modules/@nagadesign/core/src/index.ts',
      );
    } finally {
      fs.rmSync(workspace, {recursive: true, force: true});
    }
  });

  it('transpiles every package with a prebuilt stylesheet and installs no webpack hook', () => {
    const config = withNaga({transpilePackages: ['other']});
    expect(config.transpilePackages).toEqual([
      'other',
      '@nagadesign/core',
      '@nagadesign/theme-neutral',
      '@nagadesign/lab',
      '@nagadesign/charts',
      '@nagadesign/richtext',
    ]);
    expect(config.webpack).toBeUndefined();
  });

  it('leaves the turbopack config alone when no package ships source', () => {
    process.cwd.mockReturnValue(os.tmpdir());
    const turbopack = {rules: {'*.svg': ['@svgr/webpack']}};
    expect(withNaga({turbopack}).turbopack).toBe(turbopack);
  });
});

describe('withNaga alias coverage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('warns when nothing routes the packages at all', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // Nothing installed and no caller alias, so the merged map claims none of
    // the packages — the pre-0.5.3 config, rather than a partial one.
    const empty = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-none-')),
    );
    try {
      withNaga().webpack({resolve: {}}, {dir: empty});
      expect(warn).toHaveBeenCalledOnce();
      expect(warn.mock.calls[0][0]).toMatch(/no alias routes/);
    } finally {
      fs.rmSync(empty, {recursive: true, force: true});
    }
  });

  it('stays quiet when at least one package resolves', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // Only @nagadesign/core is installed in the fixture; theme-neutral and
    // lab are absent and skipped. A partial map is the normal case, not a fault.
    resolveConfig();
    expect(warn).not.toHaveBeenCalled();
  });

  it('stays quiet when a caller alias already routes the packages', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // Nothing installed, so this helper generates nothing — but the caller has
    // routed the packages itself, which is a working config with nothing to
    // warn about. The check is on the merged alias map, not on what we
    // generated.
    const empty = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-caller-')),
    );
    try {
      withNaga().webpack(
        {
          resolve: {
            alias: {'@nagadesign/core': path.join(empty, 'vendored')},
          },
        },
        {dir: empty},
      );
      expect(warn).not.toHaveBeenCalled();
    } finally {
      fs.rmSync(empty, {recursive: true, force: true});
    }
  });

  it('stays quiet for an array-shaped caller alias too', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const empty = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-caller-arr-')),
    );
    try {
      withNaga().webpack(
        {
          resolve: {
            alias: [
              {
                name: '@nagadesign/core',
                onlyModule: false,
                alias: path.join(empty, 'vendored'),
              },
            ],
          },
        },
        {dir: empty},
      );
      expect(warn).not.toHaveBeenCalled();
    } finally {
      fs.rmSync(empty, {recursive: true, force: true});
    }
  });

  // A scope-level key matches no package name as a string, but webpack resolves
  // `@nagadesign/core` through it — the key is an ancestor of the request.
  // An exact key restricted to the bare scope matches only `@nagadesign`,
  // which nothing imports, so it routes no package and must not buy silence.
  // These need an app with nothing installed: with a package present the
  // generated entries route it and there is correctly nothing to report.
  const ineffective = (label, build) =>
    it(`warns for an exact scope-only alias ${label}`, () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const dir = fs.realpathSync(
        fs.mkdtempSync(path.join(os.tmpdir(), 'naga-exact-')),
      );
      try {
        build(dir, path.join(dir, 'customRoot'));
        expect(warn).toHaveBeenCalledOnce();
        expect(warn.mock.calls[0][0]).toMatch(/no alias routes/);
      } finally {
        fs.rmSync(dir, {recursive: true, force: true});
      }
    });

  ineffective('in the config', (dir, target) =>
    withNaga().webpack({resolve: {alias: {'@nagadesign$': target}}}, {dir}),
  );

  ineffective('in array form', (dir, target) =>
    withNaga().webpack(
      {
        resolve: {
          alias: [{name: '@nagadesign', onlyModule: true, alias: target}],
        },
      },
      {dir},
    ),
  );

  ineffective('from the caller webpack hook', (dir, target) =>
    withNaga({
      webpack: cfg => {
        cfg.resolve.alias['@nagadesign$'] = target;
        return cfg;
      },
    }).webpack({resolve: {alias: {}}}, {dir}),
  );

  // The boundary: exactness removes the ancestor case and only that one, so an
  // exact key at or below a package still routes a real request.
  const effectiveExact = (label, build) =>
    it(`stays quiet for an exact alias ${label}`, () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const dir = fs.realpathSync(
        fs.mkdtempSync(path.join(os.tmpdir(), 'naga-exact-ok-')),
      );
      try {
        build(dir, path.join(dir, 'customRoot'));
        expect(warn).not.toHaveBeenCalled();
      } finally {
        fs.rmSync(dir, {recursive: true, force: true});
      }
    });

  effectiveExact('on the package itself', (dir, target) =>
    withNaga().webpack(
      {resolve: {alias: {'@nagadesign/core$': target}}},
      {dir},
    ),
  );

  effectiveExact('on the package, array form', (dir, target) =>
    withNaga().webpack(
      {
        resolve: {
          alias: [
            {name: '@nagadesign/core', onlyModule: true, alias: target},
          ],
        },
      },
      {dir},
    ),
  );

  effectiveExact('on a subpath under the package', (dir, target) =>
    withNaga().webpack(
      {resolve: {alias: {'@nagadesign/core/Badge$': target}}},
      {dir},
    ),
  );

  const scoped = (label, build) =>
    it(`stays quiet for a scope-prefix alias ${label}`, () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const dir = fs.realpathSync(
        fs.mkdtempSync(path.join(os.tmpdir(), 'naga-scope-')),
      );
      try {
        build(dir, path.join(dir, 'customRoot'));
        expect(warn).not.toHaveBeenCalled();
      } finally {
        fs.rmSync(dir, {recursive: true, force: true});
      }
    });

  scoped('in the config', (dir, target) =>
    withNaga().webpack({resolve: {alias: {'@nagadesign': target}}}, {dir}),
  );

  scoped('in array form', (dir, target) =>
    withNaga().webpack(
      {
        resolve: {
          alias: [{name: '@nagadesign', onlyModule: false, alias: target}],
        },
      },
      {dir},
    ),
  );

  scoped('from the caller webpack hook', (dir, target) =>
    withNaga({
      webpack: cfg => {
        cfg.resolve.alias['@nagadesign'] = target;
        return cfg;
      },
    }).webpack({resolve: {alias: {}}}, {dir}),
  );

  it('stays quiet when the caller routes them from its webpack hook', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const empty = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-caller-hook-')),
    );
    try {
      withNaga({
        webpack: cfg => {
          cfg.resolve.alias['@nagadesign/core'] = path.join(
            empty,
            'vendored',
          );
          return cfg;
        },
      }).webpack({resolve: {alias: {}}}, {dir: empty});
      expect(warn).not.toHaveBeenCalled();
    } finally {
      fs.rmSync(empty, {recursive: true, force: true});
    }
  });
});

describe('withNaga under symlinked installs', () => {
  let root;

  /** Write files under `dir`, creating directories as needed. */
  function writeFiles(dir, files) {
    for (const [file, contents] of Object.entries(files)) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), {recursive: true});
      fs.writeFileSync(path.join(dir, file), contents);
    }
  }

  /** A minimal `@nagadesign/core` whose source imports a dependency. */
  const coreFiles = {
    'package.json': JSON.stringify({
      name: '@nagadesign/core',
      exports: {'.': {source: './src/index.ts', default: './dist/index.js'}},
    }),
    'src/index.ts': "import 'intl-messageformat';\n",
    'dist/index.js': '',
  };

  /** Link `target` at `link`, the way pnpm links a package. */
  function link(target, linkPath) {
    fs.mkdirSync(path.dirname(linkPath), {recursive: true});
    fs.symlinkSync(target, linkPath, 'junction');
  }

  /** Resolve `request` from `dir` with the resolver options webpack gets. */
  function resolveWith(resolve, dir, request) {
    const resolver = ResolverFactory.createResolver({
      fileSystem: new CachedInputFileSystem(fs, 4000),
      extensions: ['.ts', '.tsx', '.js'],
      conditionNames: ['import', 'default'],
      alias: resolve.alias,
      ...('symlinks' in resolve ? {symlinks: resolve.symlinks} : {}),
      useSyncFileSystemCalls: true,
    });
    return resolver.resolveSync({}, dir, request);
  }

  beforeAll(() => {
    root = fs.realpathSync(
      fs.mkdtempSync(path.join(os.tmpdir(), 'naga-next-links-')),
    );
  });

  afterAll(() => {
    fs.rmSync(root, {recursive: true, force: true});
  });

  it("resolves a package's own dependencies under pnpm's isolated layout", () => {
    // pnpm keeps each package and its dependencies side by side in its store,
    // and links only the app's direct dependencies into `node_modules`.
    const app = path.join(root, 'isolated');
    const store = path.join(
      app,
      'node_modules/.pnpm/@nagadesign+core@1.0.0/node_modules',
    );
    writeFiles(path.join(store, '@nagadesign/core'), coreFiles);
    writeFiles(path.join(store, 'intl-messageformat'), {
      'package.json': JSON.stringify({name: 'intl-messageformat'}),
      'index.js': '',
    });
    link(
      path.join(store, '@nagadesign/core'),
      path.join(app, 'node_modules/@nagadesign/core'),
    );
    fs.mkdirSync(path.join(app, 'src'));

    const {resolve} = withNaga({}).webpack({resolve: {}}, {dir: app});
    const entry = resolveWith(
      resolve,
      path.join(app, 'src'),
      '@nagadesign/core',
    );

    expect(
      resolveWith(resolve, path.dirname(entry), 'intl-messageformat'),
    ).toBe(path.join(store, 'intl-messageformat/index.js'));
  });

  it("scopes the source condition to a workspace link's real path", () => {
    // A workspace package links from outside any `node_modules`, so its real
    // path has no `node_modules/@nagadesign/` segment.
    const workspace = path.join(root, 'workspace');
    const app = path.join(workspace, 'apps/site');
    writeFiles(path.join(workspace, 'packages/core'), coreFiles);
    link(
      path.join(workspace, 'packages/core'),
      path.join(app, 'node_modules/@nagadesign/core'),
    );

    const config = withNaga({}).webpack({resolve: {}}, {dir: app});
    const [rule] = config.module.rules;
    // Webpack's condition semantics: a RegExp tests the path, a string
    // matches it as a prefix.
    const matches = file =>
      [rule.test]
        .flat()
        .some(condition =>
          typeof condition === 'string'
            ? file.startsWith(condition)
            : condition.test(file),
        );

    expect(rule.resolve.conditionNames).toEqual(['source', '...']);
    expect(matches(path.join(workspace, 'packages/core/src/index.ts'))).toBe(
      true,
    );
    expect(matches(path.join(workspace, 'packages/core-x/src/index.ts'))).toBe(
      false,
    );
    expect(matches(path.join(app, 'src/page.tsx'))).toBe(false);
  });
});
