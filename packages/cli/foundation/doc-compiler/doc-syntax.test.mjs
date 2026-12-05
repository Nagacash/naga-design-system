// Copyright (c) Meta Platforms, Inc. and affiliates.

import {describe, expect, it} from 'vitest';

import {
  commandTokensIn,
  DOC_PACKAGE_MANAGERS,
  parseCommandToken,
  renderCommandTokens,
  renderPmStep,
  tokenForCommand,
  unknownTokensIn,
  unclosedTokensIn,
} from './doc-syntax.mjs';

/** @param {string} body */
function pm(body) {
  const step = parseCommandToken('pm', body);
  if ('error' in step) throw new Error(step.error);
  if (step.kind !== 'pm') throw new Error('not a pm step');
  return step;
}

/** @param {string} body */
const everyManager = body =>
  Object.fromEntries(
    DOC_PACKAGE_MANAGERS.map(each => [each, renderPmStep(pm(body), each)]),
  );

describe('renderPmStep', () => {
  // Each row was run on npm 10.9, pnpm 11.10, Yarn 4.18, Yarn 1.22 and Bun
  // 1.4 in a throwaway project, and did what the token says.
  it('adds packages, as dependencies or dev dependencies', () => {
    expect(everyManager('install @acme/x')).toEqual({
      npm: 'npm install @acme/x',
      pnpm: 'pnpm add @acme/x',
      yarn: 'yarn add @acme/x',
      'yarn-classic': 'yarn add @acme/x',
      bun: 'bun add @acme/x',
    });
    expect(everyManager('install @acme/x --dev')).toEqual({
      npm: 'npm install -D @acme/x',
      pnpm: 'pnpm add -D @acme/x',
      yarn: 'yarn add -D @acme/x',
      'yarn-classic': 'yarn add -D @acme/x',
      bun: 'bun add -d @acme/x',
    });
    expect(everyManager('install')).toEqual({
      npm: 'npm install',
      pnpm: 'pnpm install',
      yarn: 'yarn install',
      'yarn-classic': 'yarn install',
      bun: 'bun install',
    });
  });

  it('installs for the computer, with npm where Yarn 2 has no global install', () => {
    expect(everyManager('install @nagadesign/cli --global')).toEqual({
      npm: 'npm install -g @nagadesign/cli',
      pnpm: 'pnpm add -g @nagadesign/cli',
      yarn: 'npm install -g @nagadesign/cli',
      'yarn-classic': 'yarn global add @nagadesign/cli',
      bun: 'bun add -g @nagadesign/cli',
    });
    expect(everyManager('remove @nagadesign/cli --global')).toEqual({
      npm: 'npm uninstall -g @nagadesign/cli',
      pnpm: 'pnpm remove -g @nagadesign/cli',
      yarn: 'npm uninstall -g @nagadesign/cli',
      'yarn-classic': 'yarn global remove @nagadesign/cli',
      bun: 'bun remove -g @nagadesign/cli',
    });
  });

  it('passes script arguments with `--` only where the package manager needs it', () => {
    // pnpm and Yarn 2 hand a `--` on to the script; npm needs one.
    expect(everyManager('run build --watch')).toEqual({
      npm: 'npm run build -- --watch',
      pnpm: 'pnpm run build --watch',
      yarn: 'yarn run build --watch',
      'yarn-classic': 'yarn run build --watch',
      bun: 'bun run build --watch',
    });
  });

  it('runs an installed binary, and a package without installing it', () => {
    expect(everyManager('exec tsc --noEmit')).toEqual({
      npm: 'npx tsc --noEmit',
      pnpm: 'pnpm exec tsc --noEmit',
      yarn: 'yarn run tsc --noEmit',
      'yarn-classic': 'yarn run tsc --noEmit',
      bun: 'bunx tsc --noEmit',
    });
    expect(everyManager('dlx @nagadesign/cli init')).toEqual({
      npm: 'npx @nagadesign/cli init',
      pnpm: 'pnpm dlx @nagadesign/cli init',
      yarn: 'yarn dlx @nagadesign/cli init',
      'yarn-classic': 'npx @nagadesign/cli init',
      bun: 'bunx @nagadesign/cli init',
    });
  });

  it('updates packages, to the latest release when asked', () => {
    expect(everyManager('update @acme/x --latest')).toEqual({
      npm: 'npm install @acme/x@latest',
      pnpm: 'pnpm update --latest @acme/x',
      yarn: 'yarn up @acme/x',
      'yarn-classic': 'yarn upgrade --latest @acme/x',
      bun: 'bun update --latest @acme/x',
    });
  });

  it('updates within the declared range unless asked for the latest', () => {
    expect(everyManager('update @acme/x')).toEqual({
      npm: 'npm update @acme/x',
      pnpm: 'pnpm update @acme/x',
      yarn: 'yarn up -R @acme/x',
      'yarn-classic': 'yarn upgrade @acme/x',
      bun: 'bun update @acme/x',
    });
  });

  it('passes an initializer its flags, after `--` on npm', () => {
    expect(everyManager('create vite my-app --template react')).toEqual({
      npm: 'npm create vite my-app -- --template react',
      pnpm: 'pnpm create vite my-app --template react',
      yarn: 'yarn create vite my-app --template react',
      'yarn-classic': 'yarn create vite my-app --template react',
      bun: 'bun create vite my-app --template react',
    });
  });
});

describe('a token whose body holds braces or quotes', () => {
  it('renders and is found by doctor', () => {
    const text =
      'Run {@pm-only npm "edits package.json" pkg set \'exports={}\' --json} first.';
    expect(renderCommandTokens(text, {stem: 'naga', pm: 'pnpm'})).toBe(
      "Run `npm pkg set 'exports={}' --json` (only with npm: edits package.json) first.",
    );
    expect(commandTokensIn(text).map(each => each.name)).toEqual(['pm-only']);
  });
});

describe('the token for a script, binary or initializer', () => {
  it('keeps every word after the name, flags included', () => {
    expect(tokenForCommand('pnpm exec tsc --noEmit')).toBe(
      '{@pm exec tsc --noEmit}',
    );
    expect(
      tokenForCommand('pnpm dlx create-vite my-app --template react'),
    ).toBe('{@pm dlx create-vite my-app --template react}');
    expect(tokenForCommand('pnpm run build -d')).toBe('{@pm run build -d}');
    expect(tokenForCommand('npm run test -- -g smoke')).toBe(
      '{@pm run test -g smoke}',
    );
  });
});

describe('npm script shortcuts', () => {
  it('suggest {@pm run …}, which every package manager runs', () => {
    expect(tokenForCommand('npm test')).toBe('{@pm run test}');
    expect(tokenForCommand('npm start -- --port 3000')).toBe(
      '{@pm run start --port 3000}',
    );
    expect(tokenForCommand('npm test -- --watch')).toBe(
      '{@pm run test --watch}',
    );
    expect(tokenForCommand('npm run-script build')).toBe('{@pm run build}');
  });
});

describe('a token that never closes', () => {
  it('counts a token broken across lines, or holding a backtick, as unclosed', () => {
    expect(
      unclosedTokensIn(
        '{@command theme palette generate palette.config.json \\\n  --out src/acme.palette.ts}',
      ),
    ).toEqual(['{@command theme palette generate palette.config.json \\']);
    expect(
      unclosedTokensIn(
        'Run {@pm-only npm "edits `package.json`" pkg set name=acme}.',
      ),
    ).toHaveLength(1);
  });

  it('is found, with the rest of its line', () => {
    expect(
      unclosedTokensIn(
        'Run {@pm install @acme/widgets --dev and go.\nNext {@command doctor}.',
      ),
    ).toEqual(['{@pm install @acme/widgets --dev and go.']);
    expect(
      unclosedTokensIn('Run {@pm-only npm "never closes pkg set x}.'),
    ).toEqual(['{@pm-only npm "never closes pkg set x}.']);
  });
});

describe('parseCommandToken', () => {
  it('names what is wrong and how to write it', () => {
    expect(parseCommandToken('pm', 'install -D x')).toMatchObject({
      error: expect.stringContaining('--dev'),
    });
    expect(parseCommandToken('pm', 'add x')).toMatchObject({
      error: expect.stringContaining('install'),
    });
    expect(parseCommandToken('pm', 'install x@^1.2.0 --exact')).toMatchObject({
      error: expect.stringContaining('range'),
    });
    expect(parseCommandToken('pm', 'update --latest')).toMatchObject({
      error: expect.stringContaining('packages'),
    });
    expect(parseCommandToken('pm-only', 'npm pkg set name=x')).toMatchObject({
      error: expect.stringContaining('reason'),
    });
    expect(parseCommandToken('pm-only', 'npmx "why" pkg')).toMatchObject({
      error: expect.stringContaining('package manager'),
    });
    expect(parseCommandToken('command', 'naga docs')).toMatchObject({
      error: expect.stringContaining('{@command docs}'),
    });
  });

  it('reads a one-manager step with its reason', () => {
    expect(
      parseCommandToken(
        'pm-only',
        'npm "no other manager has it" pkg set name=x',
      ),
    ).toEqual({
      kind: 'pm-only',
      manager: 'npm',
      reason: 'no other manager has it',
      args: ['pkg', 'set', 'name=x'],
    });
  });
});

describe('renderCommandTokens', () => {
  const reader = {stem: 'pnpm exec naga', pm: /** @type {const} */ ('pnpm')};

  it('renders each token for the reader, as a code span in prose', () => {
    expect(
      renderCommandTokens(
        'Add it with {@pm install @acme/x}, then run {@command docs acme}.',
        reader,
      ),
    ).toBe(
      'Add it with `pnpm add @acme/x`, then run `pnpm exec naga docs acme`.',
    );
  });

  it('renders a fence inside prose as a code block in its language', () => {
    expect(
      renderCommandTokens(
        [
          'Install it with {@pm install @acme/fence --dev}:',
          '',
          '```bash',
          '{@pm install @acme/fence --dev}',
          '{@command doctor}',
          '{@pm-only npm "edits package.json" pkg set x=1}',
          '```',
          '',
          '~~~text',
          '{@command doctor}',
          '~~~',
          'Then {@command doctor}.',
        ].join('\n'),
        reader,
      ),
    ).toBe(
      [
        'Install it with `pnpm add -D @acme/fence`:',
        '',
        '```bash',
        'pnpm add -D @acme/fence',
        'pnpm exec naga doctor',
        'npm pkg set x=1  # only with npm: edits package.json',
        '```',
        '',
        '~~~text',
        'pnpm exec naga doctor',
        '~~~',
        'Then `pnpm exec naga doctor`.',
      ].join('\n'),
    );
  });

  it('renders inside a code span and a code block without extra ticks', () => {
    expect(renderCommandTokens('Run `{@pm run build}`.', reader)).toBe(
      'Run `pnpm run build`.',
    );
    expect(
      renderCommandTokens(
        '{@pm install}\n{@command integration check --strict}',
        reader,
        'bash',
      ),
    ).toBe('pnpm install\npnpm exec naga integration check --strict');
  });

  it('shows a one-manager step with its reason, as a comment in a shell block', () => {
    expect(
      renderCommandTokens(
        '{@pm-only npm "pnpm and Yarn have no pkg" pkg set name=x}',
        reader,
      ),
    ).toBe('`npm pkg set name=x` (only with npm: pnpm and Yarn have no pkg)');
    expect(
      renderCommandTokens(
        '{@pm-only pnpm "once per computer" setup}',
        reader,
        'sh',
      ),
    ).toBe('pnpm setup  # only with pnpm: once per computer');
  });

  it('shows {@@…} as written, and leaves a token that does not parse as it was', () => {
    expect(renderCommandTokens('Write {@@pm install x}.', reader)).toBe(
      'Write {@pm install x}.',
    );
    expect(
      renderCommandTokens('{@pm add x} and {@link generic:x}', reader),
    ).toBe('{@pm add x} and {@link generic:x}');
  });
});

describe('an install step with a pin', () => {
  const theme = '@nagadesign/theme-neutral';
  /** @type {import('./doc-syntax.mjs').DocPin} */
  const pin = name =>
    name.startsWith('@nagadesign/')
      ? {spec: `${name}@0.7.10`, exact: true}
      : null;

  it('names each pinned package at its version, saved exactly when every package is pinned exactly', () => {
    expect(
      renderCommandTokens(
        `{@pm install ${theme}}`,
        {stem: 'naga', pm: 'npm', pin},
        'bash',
      ),
    ).toBe(`npm install -E ${theme}@0.7.10`);
    expect(
      renderCommandTokens(
        `{@pm install ${theme}}`,
        {stem: 'naga', pm: 'bun', pin},
        'bash',
      ),
    ).toBe(`bun add --exact ${theme}@0.7.10`);
  });

  it('saves nothing exactly beside a package the pin leaves alone, or beside a range', () => {
    expect(
      renderCommandTokens(
        `{@pm install @nagadesign/core @stylexjs/stylex ${theme}}`,
        {stem: 'naga', pm: 'pnpm', pin},
        'bash',
      ),
    ).toBe(
      `pnpm add @nagadesign/core@0.7.10 @stylexjs/stylex ${theme}@0.7.10`,
    );
    expect(
      renderCommandTokens(
        `{@pm install ${theme}}`,
        {
          stem: 'naga',
          pm: 'npm',
          pin: name => ({spec: `"${name}@^0.7.10"`, exact: false}),
        },
        'bash',
      ),
    ).toBe(`npm install "${theme}@^0.7.10"`);
  });

  it('drops an exact flag the doc writes when a pinned package is saved as a range', () => {
    expect(
      renderCommandTokens(
        `{@pm install ${theme} --exact}`,
        {
          stem: 'naga',
          pm: 'npm',
          pin: name => ({spec: `"${name}@^0.7.10"`, exact: false}),
        },
        'bash',
      ),
    ).toBe(`npm install "${theme}@^0.7.10"`);
  });

  it('names no release after a shell block moves to another folder', () => {
    const reader = {stem: 'naga', pm: /** @type {const} */ ('npm'), pin};
    expect(
      renderCommandTokens(
        `{@pm install ${theme}}\nmkdir my-app && cd my-app\n{@pm install ${theme}}`,
        reader,
        'bash',
      ).split('\n'),
    ).toEqual([
      `npm install -E ${theme}@0.7.10`,
      'mkdir my-app && cd my-app',
      `npm install ${theme}`,
    ]);
    expect(
      renderCommandTokens(
        `{@pm install ${theme}} && cd .. && {@pm install ${theme}}`,
        reader,
        'bash',
      ),
    ).toBe(`npm install -E ${theme}@0.7.10 && cd .. && npm install ${theme}`);
    expect(
      renderCommandTokens(
        [
          '```bash',
          'cd ..',
          `{@pm install ${theme}}`,
          '```',
          `Then {@pm install ${theme}}.`,
        ].join('\n'),
        reader,
      ).split('\n'),
    ).toEqual([
      '```bash',
      'cd ..',
      `npm install ${theme}`,
      '```',
      `Then \`npm install -E ${theme}@0.7.10\`.`,
    ]);
  });

  it('keeps a version the doc writes, a global install, and every other step as written', () => {
    const reader = {stem: 'naga', pm: /** @type {const} */ ('npm'), pin};
    expect(
      renderCommandTokens(`{@pm install ${theme}@latest}`, reader, 'bash'),
    ).toBe(`npm install ${theme}@latest`);
    expect(
      renderCommandTokens(
        '{@pm install --global @nagadesign/cli}',
        reader,
        'bash',
      ),
    ).toBe('npm install -g @nagadesign/cli');
    expect(renderCommandTokens(`{@pm remove ${theme}}`, reader, 'bash')).toBe(
      `npm uninstall ${theme}`,
    );
    expect(
      renderCommandTokens(
        `{@pm install ${theme}}`,
        {stem: 'naga', pm: 'npm'},
        'bash',
      ),
    ).toBe(`npm install ${theme}`);
  });
});

describe('tokenForCommand', () => {
  it.each([
    [
      'npm install -D @nagadesign/cli',
      '{@pm install @nagadesign/cli --dev}',
    ],
    [
      'pnpm add -g @nagadesign/cli',
      '{@pm install @nagadesign/cli --global}',
    ],
    [
      'yarn global add @nagadesign/cli',
      '{@pm install @nagadesign/cli --global}',
    ],
    [
      'npm uninstall -g @nagadesign/cli',
      '{@pm remove @nagadesign/cli --global}',
    ],
    ['npm install', '{@pm install}'],
    ['yarn typecheck', '{@pm run typecheck}'],
    ['npx tsc --noEmit', '{@pm exec tsc --noEmit}'],
    ['npx @nagadesign/cli init', '{@pm dlx @nagadesign/cli init}'],
    ['pnpm exec naga docs theme', '{@command docs theme}'],
    ['yarn naga integration verify', '{@command integration verify}'],
    ['npm run naga -- docs tokens', '{@command docs tokens}'],
    ['naga docs theme', '{@command docs theme}'],
    ['npm pkg set name=x', '{@pm-only npm "<why only npm>" pkg set name=x}'],
    ['pnpm setup', '{@pm-only pnpm "<why only pnpm>" setup}'],
  ])('%s is written %s', (command, token) => {
    expect(tokenForCommand(command)).toBe(token);
  });

  it('leaves a command that is not a package manager or the CLI', () => {
    expect(tokenForCommand('git status')).toBeNull();
  });

  it('suggests a token that renders back to the command in its own package manager', () => {
    const step = pm('install @nagadesign/cli --dev');
    expect(renderPmStep(step, 'npm')).toBe('npm install -D @nagadesign/cli');
  });
});

describe('commandTokensIn and unknownTokensIn', () => {
  it('finds each token with its parse, and names the ones that are not doc tokens', () => {
    const text =
      '{@pm install x} {@command docs} {@pm add y} {@@pm z} {@cmd docs} {@link generic:a}';
    expect(
      commandTokensIn(text).map(each => [each.name, 'error' in each.step]),
    ).toEqual([
      ['pm', false],
      ['command', false],
      ['pm', true],
    ]);
    expect(unknownTokensIn(text)).toEqual(['{@cmd docs}']);
  });
});
