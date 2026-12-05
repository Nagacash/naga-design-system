// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file CommandDoc for the `naga theme` command group. It is a real group,
 * not a compatibility alias. Its subcommands own the work.
 */

/** @type {import('@nagadesign/cli/authoring').CommandDoc} */
export const doc = {
  type: 'command',
  name: 'theme',
  displayName: 'naga theme',
  namespace: 'cli/commands',
  summary: 'Add, switch, build, and author themes',
  description:
    'The theme command group. Add built themes to an app, choose its default, remove them, list available and added themes, or eject source to make a local fork. The authoring commands build themes, generate palettes, write the annotated template, and list component theme targets.',
  subcommands: [
    'build',
    'list',
    'add',
    'remove',
    'use',
    'eject',
    'template',
    'palette',
    'targets',
  ],
  examples: [
    {label: 'List available and added themes', cli: 'naga theme list'},
    {label: 'Import a theme into the app', cli: 'naga theme add ocean'},
    {label: 'Choose the default', cli: 'naga theme use ocean'},
    {label: 'Fork source to customize', cli: 'naga theme eject ocean'},
    {
      label: 'Generate a palette candidate',
      cli: 'naga theme palette generate palette.config.json',
    },
    {label: 'See what a theme can override', cli: 'naga theme targets'},
  ],
  exitCodes: [
    {code: 0, when: 'help is shown or a subcommand succeeds'},
    {code: 1, when: 'an unknown subcommand or a subcommand failure'},
  ],
  related: ['init'],
};
