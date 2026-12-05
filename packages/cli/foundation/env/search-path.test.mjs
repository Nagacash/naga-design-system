// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file Reading the `naga` commands on the search path (spec AST-081
 * FR11): links, and each package manager's shim, down to the CLI package and
 * its version. Also the walk every command name takes along the search path.
 */

import {afterEach, describe, expect, it} from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  nagaCommandsOnSearchPath,
  nagaCliRootOf,
  executablesOnSearchPath,
} from './search-path.mjs';
import {
  cleanupFixtures,
  tempDir,
  writeJson,
} from '../../test-utils/release-fixtures.mjs';

afterEach(cleanupFixtures);

/**
 * A CLI package at `dir`, with or without the hand-off.
 * @param {string} dir
 * @param {string} version
 * @param {boolean} [handsOff]
 */
function cliPackage(dir, version, handsOff = false) {
  writeJson(path.join(dir, 'package.json'), {
    name: '@nagadesign/cli',
    version,
  });
  if (handsOff) {
    fs.mkdirSync(path.join(dir, 'foundation', 'release'), {recursive: true});
    fs.writeFileSync(path.join(dir, 'foundation', 'release', 'choose.mjs'), '');
  }
  return dir;
}

/**
 * An executable shim at `file` with `text`.
 * @param {string} file
 * @param {string} text
 */
function shim(file, text) {
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(file, text);
  fs.chmodSync(file, 0o755);
  return file;
}

describe.skipIf(process.platform === 'win32')('nagaCliRootOf', () => {
  it('reads a pnpm 10 shim ($basedir)', () => {
    const home = tempDir('pnpm');
    const pkg = cliPackage(
      path.join(home, 'global', '5', 'node_modules', '@nagadesign', 'cli'),
      '0.6.8',
    );
    const bin = shim(
      path.join(home, 'naga'),
      '#!/bin/sh\nbasedir=$(dirname "$0")\nexec node "$basedir/global/5/node_modules/@nagadesign/cli/clients/cli/bin/naga.mjs" "$@"\n',
    );
    expect(nagaCliRootOf(bin)).toBe(pkg);
  });

  it('reads a pnpm 12 shim ($basedir_abs, a folder above the shim)', () => {
    const home = tempDir('pnpm12');
    const pkg = cliPackage(
      path.join(
        home,
        'global',
        'v11',
        '3f2a',
        'node_modules',
        '@nagadesign',
        'cli',
      ),
      '0.6.8',
    );
    const bin = shim(
      path.join(home, 'bin', 'naga'),
      [
        '#!/bin/sh',
        'basedir=$(dirname "$(echo "$0" | sed -e \'s,\\\\,/,g\')")',
        'basedir_abs=$(cd "$basedir" && pwd)',
        'exec node "$basedir_abs/../global/v11/3f2a/node_modules/@nagadesign/cli/clients/cli/bin/naga.mjs" "$@"',
        '',
      ].join('\n'),
    );
    expect(nagaCliRootOf(bin)).toBe(pkg);
    const [row] = nagaCommandsOnSearchPath({
      searchPath: path.dirname(bin),
      platform: 'linux',
    });
    expect(row).toEqual({
      file: bin,
      naga: true,
      cliRoot: pkg,
      version: '0.6.8',
      handsOff: false,
    });
  });

  it('reads a cmd-shim-target comment with an absolute target', () => {
    const elsewhere = tempDir('target');
    const pkg = cliPackage(
      path.join(elsewhere, 'node_modules', '@nagadesign', 'cli'),
      '0.8.0',
      true,
    );
    const bin = shim(
      path.join(tempDir('bin'), 'naga'),
      `#!/bin/sh\n# cmd-shim-target=${path.join(pkg, 'clients', 'cli', 'bin', 'naga.mjs')}\nexec node "$TARGET" "$@"\n`,
    );
    expect(nagaCliRootOf(bin)).toBe(pkg);
    expect(
      nagaCommandsOnSearchPath({
        searchPath: path.dirname(bin),
        platform: 'linux',
      })[0],
    ).toMatchObject({version: '0.8.0', handsOff: true});
  });
});

describe.skipIf(process.platform === 'win32')('executablesOnSearchPath', () => {
  it("finds each folder's first runnable name, in search-path order", () => {
    const first = tempDir('walk');
    shim(path.join(first, 'tool'), '');
    const second = tempDir('walk');
    shim(path.join(second, 'tool.cmd'), '');
    shim(path.join(second, 'tool'), '');
    expect(
      executablesOnSearchPath(['tool.cmd', 'tool'], {
        searchPath: [first, second].join(path.delimiter),
        platform: 'linux',
      }),
    ).toEqual([path.join(first, 'tool'), path.join(second, 'tool.cmd')]);
  });

  it('skips a file this user may not run, a directory, and a missing folder', () => {
    const plain = tempDir('walk');
    fs.writeFileSync(path.join(plain, 'tool'), '');
    fs.chmodSync(path.join(plain, 'tool'), 0o644);
    const folder = tempDir('walk');
    fs.mkdirSync(path.join(folder, 'tool'));
    const missing = path.join(tempDir('walk'), 'missing');
    expect(
      executablesOnSearchPath(['tool'], {
        searchPath: ['', plain, folder, missing].join(path.delimiter),
        platform: 'linux',
      }),
    ).toEqual([]);
  });
});
