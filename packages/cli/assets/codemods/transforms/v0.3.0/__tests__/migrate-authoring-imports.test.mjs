// Copyright (c) Meta Platforms, Inc. and affiliates.

import {describe, it, expect} from 'vitest';

async function applyTransform(source, path = 'test.tsx') {
  const {default: transform} = await import('../migrate-authoring-imports.mjs');
  const jscodeshift = (await import('jscodeshift')).default;
  const j = jscodeshift.withParser('tsx');
  const api = {jscodeshift: j, stats: () => {}, report: () => {}};
  const result = transform({source, path}, api);
  return result ?? source;
}

const OLD_SOURCES = [
  '@nagadesign/cli/config',
  '@nagadesign/cli/doc',
  '@nagadesign/cli/integration',
  '@nagadesign/cli/template',
  '@nagadesign/cli/codemod',
  '@nagadesign/core/authoring',
  '@nagadesign/core/config',
];

describe('migrate-authoring-imports', () => {
  for (const src of OLD_SOURCES) {
    it(`repoints a type import from ${src}`, async () => {
      const input = `import type {NagaConfig} from '${src}';\nconst c: NagaConfig = {};\n`;
      const output = await applyTransform(input);
      expect(output).toContain("from '@nagadesign/cli/authoring'");
      expect(output).not.toContain(src);
      // Bindings are untouched — only the specifier moved.
      expect(output).toContain('NagaConfig');
    });
  }

  it('repoints a value import and preserves the bindings', async () => {
    const input = `import {parseConfig} from '@nagadesign/cli/config';\n`;
    const output = await applyTransform(input);
    expect(output).toContain(
      "import {parseConfig} from '@nagadesign/cli/authoring'",
    );
  });

  it('repoints a re-export', async () => {
    const input = `export {NagaIntegration} from '@nagadesign/cli/integration';\n`;
    const output = await applyTransform(input);
    expect(output).toContain("from '@nagadesign/cli/authoring'");
    expect(output).not.toContain('@nagadesign/cli/integration');
  });

  it('repoints a dynamic import', async () => {
    const input = `const m = await import('@nagadesign/cli/codemod');\n`;
    const output = await applyTransform(input);
    expect(output).toContain("import('@nagadesign/cli/authoring')");
  });

  it('repoints a TS import-type', async () => {
    const input = `type C = import('@nagadesign/core/config').NagaConfig;\n`;
    const output = await applyTransform(input);
    expect(output).toContain("import('@nagadesign/cli/authoring').NagaConfig");
  });

  it('leaves unrelated imports untouched', async () => {
    const input = `import {Button} from '@nagadesign/core';\nimport {parseDoc} from '@nagadesign/cli/doc';\n`;
    const output = await applyTransform(input);
    expect(output).toContain("from '@nagadesign/core'");
    expect(output).toContain("from '@nagadesign/cli/authoring'");
    expect(output).not.toContain('@nagadesign/cli/doc');
  });

  it('is a no-op when there is no authoring import', async () => {
    const input = `import {Button} from '@nagadesign/core';\n`;
    const {default: transform} = await import('../migrate-authoring-imports.mjs');
    const jscodeshift = (await import('jscodeshift')).default;
    const j = jscodeshift.withParser('tsx');
    const api = {jscodeshift: j, stats: () => {}, report: () => {}};
    const result = transform({source: input, path: 'test.tsx'}, api);
    expect(result).toBeUndefined();
  });
});
