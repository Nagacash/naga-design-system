// Copyright (c) Meta Platforms, Inc. and affiliates.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

import {
  CLI_COMMANDS,
  findRunnerCommands,
  runnerCommandsIn,
} from './runner-commands.mjs';

const COMMAND_DOCS = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../clients/cli/commands',
);

describe('runnerCommandsIn', () => {
  it('finds an Naga command after a project runner, with the bare command', () => {
    expect(runnerCommandsIn('Run `pnpm exec naga docs theme`.')).toEqual([
      {written: 'pnpm exec naga docs', bare: 'naga docs', download: false},
    ]);
    expect(runnerCommandsIn('yarn naga component Button')).toEqual([
      {
        written: 'yarn naga component',
        bare: 'naga component',
        download: false,
      },
    ]);
  });

  it('always flags the unscoped name after a download runner, even alone', () => {
    expect(runnerCommandsIn('npx naga doctor; or `bunx naga`')).toEqual([
      {written: 'npx naga doctor', bare: 'naga doctor', download: true},
      {written: 'bunx naga', bare: 'naga', download: true},
    ]);
  });

  it('leaves the scoped package, a project runner named alone, and other tools', () => {
    expect(
      runnerCommandsIn(
        'Install with `npx @nagadesign/cli init`. Run it through Yarn (`yarn naga`). Format with `npx prettier --write`. `npx naga-tools init`.',
      ),
    ).toEqual([]);
  });

  it('flags `bun x`, a versioned name, and a name that ends a sentence', () => {
    expect(
      runnerCommandsIn(
        'Run `bun x naga doctor`, `npx naga@latest init` or `npx naga@0.7.1 docs`. Or just npx naga.',
      ),
    ).toEqual([
      {written: 'bun x naga doctor', bare: 'naga doctor', download: true},
      {
        written: 'npx naga@latest init',
        bare: 'naga init',
        download: true,
      },
      {written: 'npx naga@0.7.1 docs', bare: 'naga docs', download: true},
      {written: 'npx naga', bare: 'naga', download: true},
    ]);
    expect(
      runnerCommandsIn('Edit naga.config, not npx naga.config.'),
    ).toEqual([]);
  });

  it('reads a runner and its command within one line, and needs a CLI command after a project runner', () => {
    expect(
      runnerCommandsIn(
        'Through Yarn, yarn naga runs the copy in node_modules.\n```\npnpm naga\nyarn naga\n```',
      ),
    ).toEqual([]);
    expect(runnerCommandsIn('npx naga runs an unrelated package')).toEqual([
      {written: 'npx naga', bare: 'naga', download: true},
    ]);
    expect(runnerCommandsIn('pnpm\nnaga docs')).toEqual([]);
    expect(
      runnerCommandsIn('Run `npx -y naga doctor` or `npx --yes naga`.'),
    ).toEqual([
      {written: 'npx -y naga doctor', bare: 'naga doctor', download: true},
      {written: 'npx --yes naga', bare: 'naga', download: true},
    ]);
  });
});

describe('findRunnerCommands', () => {
  it('reads a topic that refers back to itself once, without crashing', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'runner-self-'));
    const file = path.join(dir, 'acme-setup.doc.mjs');
    fs.writeFileSync(
      file,
      [
        'const section = {',
        "  title: 'Overview',",
        "  content: [{type: 'prose', text: 'Run `yarn naga docs` first.'}],",
        '};',
        "const doc = {type: 'generic', name: 'acme-setup', sections: [section]};",
        'section.self = section;',
        'doc.again = doc;',
        'export default doc;',
        '',
      ].join('\n'),
    );

    const found = await findRunnerCommands({
      records: [{name: 'acme-setup', path: file}],
    });

    expect(
      found.map(({command, section, line}) => ({command, section, line})),
    ).toEqual([{command: 'yarn naga docs', section: 'Overview', line: 3}]);
  });
});

describe('CLI_COMMANDS', () => {
  it('names every top-level command the CLI documents, and nothing else', () => {
    const documented = fs
      .readdirSync(COMMAND_DOCS)
      .filter(file => file.endsWith('.doc.mjs'))
      .map(file => file.slice(0, -'.doc.mjs'.length))
      .filter(name => !name.includes('-') || name === 'gap-report')
      // The experimental group is no stable command, so a runner note never
      // names it (spec:AST-084 FR0).
      .filter(name => name !== 'experimental');
    expect([...CLI_COMMANDS].sort()).toEqual(
      [...new Set([...documented, 'help'])].sort(),
    );
  });
});
