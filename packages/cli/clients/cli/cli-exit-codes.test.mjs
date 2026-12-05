// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file End-to-end exit-code policy tests.
 *
 * Spawns the CLI as a subprocess and asserts the exit code (and JSON
 * envelope shape, where applicable) for every error path the policy
 * covers. This is the test that catches CI-script-breaking regressions:
 * if a future change accidentally restores `exit 0` on a user-visible
 * error, this file fires.
 *
 * Policy under test (see lib/cli-error.mjs for full doc-block):
 *   - Any user-visible error → exit 1 (both modes).
 *   - Help/version/empty → exit 0.
 *   - --json and non-JSON exit with the same code for the same case.
 */

import {describe, it, expect} from 'vitest';
import {runCli} from '../../test-utils/run-cli.mjs';

/** Shorthand for asserting the exit code. */
async function expectExit(args, code) {
  const r = await runCli(args);
  expect(
    r.status,
    `xds ${args.join(' ')} should exit ${code}, got ${r.status}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`,
  ).toBe(code);
  return r;
}

/** Parse the stdout of a --json invocation as a JSON envelope. */
function parseEnvelope(r) {
  try {
    return JSON.parse(r.stdout);
  } catch {
    throw new Error(`stdout was not JSON:\n${r.stdout}\n--- stderr ---\n${r.stderr}`);
  }
}

// ─── Error paths: must exit 1 ────────────────────────────────────────────────

describe('exit codes — error paths (human mode → exit 1)', () => {
  it('naga bogus-cmd → exit 1', async () => {
    const r = await expectExit(['bogus-cmd'], 1);
    expect(r.stderr).toMatch(/unknown command/i);
  });

  it('naga theme bogus → exit 1', async () => {
    const r = await expectExit(['theme', 'bogus'], 1);
    expect(r.stderr).toMatch(/unknown subcommand/i);
  });

  it('naga component bogus → exit 1', async () => {
    const r = await expectExit(['component', 'bogus'], 1);
    expect(r.stderr).toMatch(/no component named/i);
  });

  it('naga hook bogus → exit 1', async () => {
    const r = await expectExit(['hook', 'bogus'], 1);
    expect(r.stderr).toMatch(/no hook named/i);
  });

  it('naga docs bogus → exit 1', async () => {
    const r = await expectExit(['docs', 'bogus'], 1);
    expect(r.stderr).toMatch(/unknown topic/i);
  });

  it('naga --bogus-flag → exit 1', async () => {
    const r = await expectExit(['--bogus-flag'], 1);
    // Commander's unknown-option message goes to stderr.
    expect(r.stderr).toMatch(/unknown option/i);
  });
});

describe('exit codes — error paths (--json → exit 1, valid envelope)', () => {
  it('naga bogus-cmd --json → exit 1, error envelope', async () => {
    const r = await expectExit(['bogus-cmd', '--json'], 1);
    const env = parseEnvelope(r);
    expect(env.apiVersion).toBe(1);
    expect(env.error).toMatch(/unknown command/i);
  });

  it('naga component bogus --json → exit 1, error envelope', async () => {
    const r = await expectExit(['component', 'bogus', '--json'], 1);
    const env = parseEnvelope(r);
    expect(env.apiVersion).toBe(1);
    expect(env.error).toMatch(/no component named/i);
  });

  it('naga hook bogus --json → exit 1, error envelope', async () => {
    const r = await expectExit(['hook', 'bogus', '--json'], 1);
    const env = parseEnvelope(r);
    expect(env.apiVersion).toBe(1);
    expect(env.error).toMatch(/no hook named/i);
  });

  it('naga docs bogus --json → exit 1, error envelope', async () => {
    const r = await expectExit(['docs', 'bogus', '--json'], 1);
    const env = parseEnvelope(r);
    expect(env.apiVersion).toBe(1);
    expect(env.error).toMatch(/unknown topic/i);
  });
});

// ─── Success paths: must exit 0 (positive controls) ──────────────────────────

describe('exit codes — success paths (exit 0)', () => {
  it('naga (no args) → exit 0, prints help', async () => {
    const r = await expectExit([], 0);
    // Help should land on stdout (Commander default for help()).
    expect(r.stdout + r.stderr).toMatch(/Usage:/);
  });

  it('naga --help → exit 0', async () => {
    await expectExit(['--help'], 0);
  });

  it('naga --version → exit 0, prints a version', async () => {
    const r = await expectExit(['--version'], 0);
    expect(r.stdout.trim()).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('naga component (list mode) → exit 0', async () => {
    await expectExit(['component'], 0);
  });

  it('naga component Button → exit 0', async () => {
    await expectExit(['component', 'Button'], 0);
  });

  it('naga docs (list mode) → exit 0', async () => {
    await expectExit(['docs'], 0);
  });

  it('naga theme (no subcommand) → exit 0, shows help', async () => {
    // Bare theme without a subcommand is a help-display case → exit 0.
    await expectExit(['theme'], 0);
  });

  it('naga hook (list mode) → exit 0', async () => {
    await expectExit(['hook'], 0);
  });
});

// ─── Mode parity: same case must exit the same in both modes ────────────────

describe('exit codes — JSON / non-JSON parity', () => {
  const cases = [
    ['bogus-cmd'],
    ['component', 'bogus'],
    ['hook', 'bogus'],
    ['docs', 'bogus'],
  ];

  for (const args of cases) {
    it(`xds ${args.join(' ')} — exit code matches with and without --json`, async () => {
      const human = await runCli(args);
      const jsonRun = await runCli([...args, '--json']);
      expect(jsonRun.status).toBe(human.status);
      expect(jsonRun.status).toBe(1);
    });
  }
});
