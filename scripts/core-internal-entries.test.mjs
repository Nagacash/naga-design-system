// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file core-internal-entries.test.mjs
 * @input The repository's ESLint config
 * @output Pins who may import Core's internal entries
 *   (`@nagadesign/core/internal/*`, spec:AST-017 FR21,
 *   architecture:react-component-runtime INV13): Core and Lab, and Charts
 *   only its calendar entry, through the shared
 *   `@naga/no-core-internal-import` rule
 * @position Node test over the lint config, so it needs no build; the rule's
 *   own cases live beside it in internal/eslint-plugin-naga
 */

import {createRequire} from 'node:module';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import nagaEslintPlugin from '../internal/eslint-plugin-naga/index.js';

const REPO = path.resolve(import.meta.dirname, '..');
const require = createRequire(path.join(REPO, 'package.json'));
const {ESLint, Linter} = require('eslint');
const tseslint = require('typescript-eslint');

const eslint = new ESLint({cwd: REPO});
const RULE = '@naga/no-core-internal-import';
const CALENDAR = '@nagadesign/core/internal/calendar-system';

/** The rule's setting as the repository's config resolves it for `file`. */
async function settingAt(file) {
  const config = await eslint.calculateConfigForFile(path.join(REPO, file));
  return config.rules?.[RULE];
}

/** The rule's severity as the repository's config resolves it for `file`. */
async function severityAt(file) {
  const setting = await settingAt(file);
  const level = Array.isArray(setting) ? setting[0] : setting;
  return level === 2 || level === 'error'
    ? 'error'
    : level === 1 || level === 'warn'
      ? 'warn'
      : 'off';
}

/** The specifiers this rule reports in `code`, with `file`'s setting. */
async function reportedAt(file, code) {
  const linter = new Linter({configType: 'flat'});
  const messages = linter.verify(
    code,
    {
      files: ['**/*.tsx'],
      languageOptions: {parser: tseslint.parser},
      plugins: {'@naga': nagaEslintPlugin},
      rules: {[RULE]: await settingAt(file)},
    },
    {filename: file},
  );
  return messages.map(m => m.message.match(/^'([^']+)'/)?.[1] ?? m.message);
}

describe('core internal entries in lint', () => {
  it('are refused outside Core, Lab and Charts', async () => {
    expect(await severityAt('apps/docsite/src/Example.tsx')).toBe('error');
    expect(await settingAt('apps/docsite/src/Example.tsx')).toEqual([2]);
  });

  it('are refused in Charts, except the calendar entry', async () => {
    const file = 'packages/charts/src/Example.tsx';
    expect(await settingAt(file)).toEqual([2, {allow: [CALENDAR]}]);
    const reported = await reportedAt(
      file,
      [
        `import {useCalendarSystem} from '${CALENDAR}';`,
        `import {useReorderSession} from '@nagadesign/core/internal/reorder';`,
        `import {touch} from '@nagadesign/core/internal/touch';`,
        `import {spring} from '@nagadesign/core/motion';`,
        `import {GestureArena} from '@nagadesign/core/gestures';`,
        `import {x} from '../../core/src/internal/calendar-system';`,
      ].join('\n'),
    );
    expect(reported).toEqual([
      '@nagadesign/core/internal/reorder',
      '@nagadesign/core/internal/touch',
      '@nagadesign/core/motion',
      '@nagadesign/core/gestures',
      '../../core/src/internal/calendar-system',
    ]);
  });

  it('are allowed in Core and Lab', async () => {
    for (const file of [
      'packages/lab/src/Example/Example.tsx',
      'packages/core/src/Example/Example.tsx',
    ]) {
      expect(await severityAt(file), file).toBe('off');
    }
  });
});
