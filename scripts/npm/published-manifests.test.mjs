// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Published packages name their @nagadesign packages at this
 * release's version (scripts/npm/published-manifests.mjs).
 */

import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';

import {
  alignmentProblems,
  canaryOnlyNames,
  isPublished,
  PENDING_ALIGNMENT,
  publishedPackages,
  releaseVersions,
} from './published-manifests.mjs';

const ROOT = path.resolve(import.meta.dirname, '../..');
const versions = new Map([
  ['@nagadesign/core', '0.7.9'],
  ['@nagadesign/theme-neutral', '0.7.9'],
]);
const roots = [];
afterEach(() => {
  for (const root of roots.splice(0)) {
    fs.rmSync(root, {recursive: true, force: true});
  }
});

describe('alignmentProblems', () => {
  it("accepts this release's exact version", () => {
    for (const spec of ['0.7.9']) {
      expect(
        alignmentProblems(
          {
            name: '@nagadesign/cli',
            peerDependencies: {'@nagadesign/core': spec},
          },
          versions,
        ),
      ).toEqual([]);
    }
  });

  it('refuses "*", another release and any other range', () => {
    for (const spec of [
      '*',
      '0.7.0',
      '>=0.7.0',
      '^0.7.0',
      '^0.7.9',
      'workspace:*',
    ]) {
      expect(
        alignmentProblems(
          {
            name: '@nagadesign/theme-neutral',
            peerDependencies: {'@nagadesign/core': spec},
          },
          versions,
        ),
      ).toEqual([
        `@nagadesign/theme-neutral: peerDependencies @nagadesign/core is "${spec}"; name this release's version, "0.7.9"`,
      ]);
    }
  });

  it('checks dependencies and optional dependencies too, but not devDependencies', () => {
    const problems = alignmentProblems(
      {
        name: '@nagadesign/x',
        dependencies: {'@nagadesign/core': '*'},
        optionalDependencies: {'@nagadesign/theme-neutral': '*'},
        devDependencies: {'@nagadesign/core': '*'},
      },
      versions,
    );
    expect(problems).toHaveLength(2);
    expect(problems[0]).toContain('dependencies @nagadesign/core');
    expect(problems[1]).toContain(
      'optionalDependencies @nagadesign/theme-neutral',
    );
  });

  it('refuses an @nagadesign package that is not in this release, and ignores other scopes', () => {
    expect(
      alignmentProblems(
        {
          name: '@nagadesign/cli',
          peerDependencies: {'@nagadesign/gone': '1.0.0', react: '*'},
        },
        versions,
      ),
    ).toEqual([
      '@nagadesign/cli: peerDependencies names @nagadesign/gone, which npm does not receive in this release',
    ]);
  });
});

describe('the pending exception', () => {
  it('lets only the CLI\'s optional Core peer stay "*"', () => {
    expect(PENDING_ALIGNMENT).toHaveLength(1);
    expect(
      alignmentProblems(
        {
          name: '@nagadesign/cli',
          peerDependencies: {'@nagadesign/core': '*'},
        },
        versions,
      ),
    ).toEqual([]);
  });

  it('does not cover another spec, field, dependency or package', () => {
    const cases = [
      {
        name: '@nagadesign/cli',
        peerDependencies: {'@nagadesign/core': '>=0.6.0'},
      },
      {name: '@nagadesign/cli', dependencies: {'@nagadesign/core': '*'}},
      {
        name: '@nagadesign/cli',
        peerDependencies: {'@nagadesign/theme-neutral': '*'},
      },
      {
        name: '@nagadesign/theme-neutral',
        peerDependencies: {'@nagadesign/core': '*'},
      },
    ];
    for (const manifest of cases) {
      expect(alignmentProblems(manifest, versions)).toHaveLength(1);
    }
  });
});

describe('canary-only packages', () => {
  const release = new Map([...versions, ['@nagadesign/lab', '0.1.9']]);
  const canaryOnly = new Set(['@nagadesign/lab']);

  it('refuses a stable package that names one', () => {
    expect(
      alignmentProblems(
        {
          name: '@nagadesign/cli',
          peerDependencies: {'@nagadesign/lab': '0.1.9'},
        },
        release,
        canaryOnly,
      ),
    ).toEqual([
      '@nagadesign/cli: peerDependencies names @nagadesign/lab, which only the canary channel publishes',
    ]);
  });

  it('lets a canary-only package name another at its version', () => {
    expect(
      alignmentProblems(
        {
          name: '@nagadesign/charts',
          private: true,
          naga: {canaryOnly: true},
          peerDependencies: {'@nagadesign/lab': '0.1.9'},
        },
        release,
        canaryOnly,
      ),
    ).toEqual([]);
  });

  it("lists this repository's canary-only packages", () => {
    const names = canaryOnlyNames(ROOT);
    expect(names.has('@nagadesign/lab')).toBe(true);
    expect(names.has('@nagadesign/core')).toBe(false);
  });
});

describe('releaseVersions', () => {
  it('counts only packages npm receives, so naming a private one fails', () => {
    const versions = releaseVersions(ROOT);
    expect(versions.get('@nagadesign/core')).toBeDefined();
    expect(versions.has('@nagadesign/theme-probe')).toBe(false);
    expect(
      alignmentProblems(
        {
          name: '@nagadesign/x',
          peerDependencies: {'@nagadesign/theme-probe': '0.5.0'},
        },
        versions,
      ),
    ).toEqual([
      '@nagadesign/x: peerDependencies names @nagadesign/theme-probe, which npm does not receive in this release',
    ]);
  });
});

describe('publishedPackages', () => {
  it("lists the canary loops' packages: public ones and private canary-only ones", () => {
    const byName = new Map(
      publishedPackages(ROOT).map(pkg => [pkg.manifest.name, pkg.dir]),
    );
    expect(byName.get('@nagadesign/core')).toBe('packages/core');
    expect(byName.get('@nagadesign/theme-neutral')).toBe(
      'packages/themes/neutral',
    );
    expect(byName.has('@nagadesign/vega')).toBe(true);
    expect(byName.has('@nagadesign/theme-probe')).toBe(false);
  });
});

describe('isPublished', () => {
  it('counts public packages and private canary-only ones', () => {
    expect(isPublished({name: '@nagadesign/core'})).toBe(true);
    expect(
      isPublished({
        name: '@nagadesign/lab',
        private: true,
        naga: {canaryOnly: true},
      }),
    ).toBe(true);
    expect(
      isPublished({name: '@nagadesign/theme-probe', private: true}),
    ).toBe(false);
    expect(isPublished({name: 'naga-docsite'})).toBe(false);
  });
});

describe('this repository', () => {
  it('publishes every package with aligned @nagadesign versions', () => {
    const result = spawnSync(
      process.execPath,
      ['scripts/npm/published-manifests.mjs'],
      {cwd: ROOT, encoding: 'utf8'},
    );
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });

  it('gives the CLI one optional peer, Core, kept at "*" until the next minor', () => {
    const cli = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'packages/cli/package.json'), 'utf8'),
    );
    expect(cli.peerDependencies).toEqual({'@nagadesign/core': '*'});
    expect(cli.peerDependenciesMeta).toEqual({
      '@nagadesign/core': {optional: true},
    });
  });

  it('fails the check, naming the package, when a manifest drifts', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'naga-manifests-'));
    roots.push(root);
    const write = (dir, manifest) => {
      fs.mkdirSync(path.join(root, dir), {recursive: true});
      fs.writeFileSync(
        path.join(root, dir, 'package.json'),
        JSON.stringify(manifest),
      );
    };
    write('packages/core', {name: '@nagadesign/core', version: '0.7.9'});
    write('packages/cli', {
      name: '@nagadesign/cli',
      version: '0.7.9',
      peerDependencies: {'@nagadesign/theme-neutral': '*'},
    });
    write('packages/themes/neutral', {
      name: '@nagadesign/theme-neutral',
      version: '0.7.9',
    });
    write('packages/themes/probe', {
      name: '@nagadesign/theme-probe',
      version: '0.5.0',
      private: true,
    });
    expect(releaseVersions(root).has('@nagadesign/theme-probe')).toBe(false);
    expect(releaseVersions(root).get('@nagadesign/theme-neutral')).toBe(
      '0.7.9',
    );
    const result = spawnSync(
      process.execPath,
      [path.join(ROOT, 'scripts/npm/published-manifests.mjs')],
      {cwd: root, encoding: 'utf8'},
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      '@nagadesign/cli: peerDependencies @nagadesign/theme-neutral is "*"',
    );
  });
});
