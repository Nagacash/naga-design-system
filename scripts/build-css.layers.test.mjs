// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file build-css.layers.test.mjs
 * spec:AST-080 FR3: every package stylesheet registers the Naga layer order
 * and keeps every rule inside its one layer, `naga-base`.
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {beforeAll, describe, expect, it} from 'vitest';
import {ensureCoreBuilt} from '../packages/cli/clients/cli/commands/ensure-core-built.mjs';
import {NAGA_LAYER_ORDER, composePackageStylesheet} from './build-css.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Split a stylesheet into its top-level statements, comments removed: each is
 * either an at-rule statement ending in `;` or a block (`prelude { … }`).
 */
function topLevelStatements(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const statements = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) {
        statements.push(text.slice(start, i + 1).trim());
        start = i + 1;
      }
    } else if (ch === ';' && depth === 0) {
      statements.push(text.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  expect(depth).toBe(0);
  expect(text.slice(start).trim()).toBe('');
  return statements.filter(Boolean);
}

/** Assert FR3's shape: the order line first, then exactly one block in `layer`. */
function expectOneNagaLayer(css, layer) {
  const statements = topLevelStatements(css);
  expect(statements[0]).toBe(NAGA_LAYER_ORDER);
  expect(statements).toHaveLength(2);
  expect(statements[1].startsWith(`@layer ${layer} {`)).toBe(true);
}

describe('package stylesheets register the Naga layer order (spec:AST-080 FR3)', () => {
  it('names the same order theme output registers', () => {
    expect(NAGA_LAYER_ORDER).toBe('@layer reset, naga-base, naga-theme;');
  });

  it('wraps compiled rules after the order line, inside naga-base only', () => {
    const css = composePackageStylesheet(
      'Probe',
      '.x1{color:red}\n@media (hover: hover){.x2:hover{color:blue}}',
    );
    expectOneNagaLayer(css, 'naga-base');
    expect(css).toContain('.x1{color:red}');
    expect(css).toContain('@media (hover: hover){.x2:hover{color:blue}}');
  });

  it('fails the shape check for an unlayered rule', () => {
    const css = `${composePackageStylesheet('Probe', '.x1{color:red}')}.x9{color:red}\n`;
    expect(() => expectOneNagaLayer(css, 'naga-base')).toThrow();
  });

  it('fails the shape check without the order line', () => {
    const css = composePackageStylesheet('Probe', '.x1{color:red}').replace(
      `${NAGA_LAYER_ORDER}\n`,
      '',
    );
    expect(() => expectOneNagaLayer(css, 'naga-base')).toThrow();
  });

  describe('the built Core stylesheet', () => {
    let nagaCss;
    beforeAll(async () => {
      ensureCoreBuilt();
      nagaCss = await fs.readFile(
        path.join(ROOT, 'packages/core/dist/naga.css'),
        'utf8',
      );
    }, 180_000);

    it('naga.css is the order line plus one naga-base block', () => {
      expectOneNagaLayer(nagaCss, 'naga-base');
    });
  });

  it('reset.css is the order line plus one reset block', async () => {
    const resetCss = await fs.readFile(
      path.join(ROOT, 'packages/core/src/reset.css'),
      'utf8',
    );
    expectOneNagaLayer(resetCss, 'reset');
  });
});
