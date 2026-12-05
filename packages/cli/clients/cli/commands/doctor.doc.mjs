// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file CommandDoc for `naga doctor`. The terminal binding of the `doctor()`
 * function (referenced via `fn`); it carries only CLI-surface facts so a
 * converter can build Commander config + --help from one source of truth.
 * @position packages/cli/clients/cli/commands — command documentation
 */

/** @type {import('@nagadesign/cli/authoring').CommandDoc} */
export const doc = {
  type: 'command',
  name: 'doctor',
  displayName: 'naga doctor',
  namespace: 'cli/commands',
  summary: 'Diagnose Naga projects and integration packages',
  description:
    'Runs project health diagnostics by default: Node version, @nagadesign/core ' +
    'install and version alignment, theme packages, generated app themes when present, earlier copied-theme migration, config, integrations (every one naga.config names must load, linked without a config entry, ' +
    'provider identity, contribution issues), agent docs, core peer dependencies, package manager, ' +
    'Naga buttons in the project source that do nothing when pressed, ' +
    'props the project source gives Core components that they do not take, ' +
    "the docs the CLI reads, the newest release the computer knows of, with the install and upgrade commands when the project's release is older, and every `naga` command on the search path, warning when the first one is not the Naga CLI or predates the hand-off. Loading naga.config runs that file's code. " +
    'The `integration` subcommands provide authoring checks for one integration package. ' +
    'Outside a project it checks the computer instead: the Node version, the release that answered, ' +
    "the newest release this computer knows of, with the command that upgrades the CLI installed for the computer when it is older, the naga commands on the search path, the integrations installed for the computer (warning about one it skips, cannot load, or finds issues in), and whether the computer-level agent text (`{@command init --user}`) is present, matches this release, was edited, or is turned off (info only); when that text names `naga` and no `naga` command is on the search path, apart from a package runner's own copy, it says so and names the install step the text records, or npm's when it records none. " +
    'It never fails a check because the folder has no project.',
  fn: 'doctor',
  subcommands: ['integration'],
  options: [
    {
      flag: '--built <path>',
      param: 'options.built',
      description:
        'Also check a finished build before you deliver it: a project folder, a build output folder, or one built HTML file. Fails when it does not use Naga at all, and warns with each raw element, icon or custom style in its source.',
    },
  ],
  examples: [
    {label: 'Run project diagnostics', cli: 'naga doctor'},
    {label: 'Machine-readable project report', cli: 'naga doctor --json'},
    {
      label: 'Before you deliver a build: check that it uses Naga',
      cli: 'naga doctor --built dist',
    },
    {
      label: 'Validate an integration',
      cli: 'naga doctor integration validate @acme/widgets',
    },
    {
      label: 'Check template ids against Core',
      cli: 'naga doctor integration templates @acme/widgets',
    },
    {
      label: 'Check component names against Core',
      cli: 'naga doctor integration components @acme/widgets',
    },
    {
      label: 'Classify doc overlaps with Core',
      cli: 'naga doctor integration docs @acme/widgets',
    },
  ],
  outsideProject: 'own',
  exitCodes: [
    {code: 0, when: 'no checks failed (warnings are allowed)'},
    {code: 1, when: 'one or more checks failed'},
  ],
  related: ['init', 'upgrade'],
  notes: [
    {
      type: 'prose',
      text: "In global mode: outside a project, doctor checks your computer instead of a folder: `node-version`, `answering-release` (the version that answered), `newest-release`, `cli-on-path` (every naga command on your PATH), `computer-integrations` (integrations installed globally), and `computer-agent-text` (the agent guide). It never fails a check because the folder has no project. In a project, the project's version of Naga runs it, whichever naga command you start. See {@link namespace:global} and {@link generic:who-answers}.",
    },
  ],
};
