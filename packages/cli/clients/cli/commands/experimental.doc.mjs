// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file CommandDoc for the `naga experimental` command group: the one
 * namespace for experimental CLI commands (spec:AST-017 FR27). Each
 * experiment is a subcommand of it; none is added to a stable command.
 */

/** @type {import('@nagadesign/cli/authoring').CommandDoc} */
export const doc = {
  type: 'command',
  name: 'experimental',
  displayName: 'naga experimental',
  namespace: 'cli/commands',
  stability: 'experimental',
  summary:
    'Try features that may change in a patch release: icon sets, one self-contained HTML file from a page built with Naga components (not for other pages)',
  description:
    'The experimental command group. Every command under it is experimental: its arguments, options, output, and JSON may change or be removed in any patch release, with no deprecation period. A feature leaves this group when it becomes stable. Nothing here changes what any other command does unless you use it.',
  subcommands: ['icon', 'export', 'import'],
  examples: [
    {label: 'List the experiments', cli: 'naga experimental'},
    {label: 'Find an icon by meaning', cli: 'naga experimental icon delete'},
    {
      label: 'Export an Naga page as one HTML file',
      cli: 'naga experimental export page.tsx',
    },
  ],
  exitCodes: [
    {code: 0, when: 'help is shown or a subcommand succeeds'},
    {code: 1, when: 'an unknown subcommand or a subcommand failure'},
  ],
};
