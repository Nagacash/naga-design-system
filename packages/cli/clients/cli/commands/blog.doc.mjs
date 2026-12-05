// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file CommandDoc for `naga blog`. The terminal binding of the `blog()`
 * function (referenced via `fn`); its args/flags map to that function's params
 * so a converter can build Commander config + --help from one source of truth.
 * @position packages/cli/clients/cli/commands — command documentation
 */

/** @type {import('@nagadesign/cli/authoring').CommandDoc} */
export const doc = {
  type: 'command',
  name: 'blog',
  displayName: 'naga blog',
  namespace: 'cli/commands',
  summary: 'Read the Naga blog from the published feed',
  description:
    'Reads the design-system blog over its published RSS feed (never the source ' +
    "files). With no slug it lists every post; with a slug it reads that post's " +
    'full plaintext body.',
  fn: 'blog',
  args: [{name: 'slug', param: 'slug', required: false}],
  examples: [
    {label: 'List posts', cli: 'naga blog'},
    {label: 'Read one post', cli: 'naga blog introducing-naga --json'},
  ],
  outsideProject: 'same',
  exitCodes: [
    {code: 0, when: 'success'},
    {code: 1, when: 'unknown slug, or the feed or a post cannot be fetched'},
  ],
  related: ['docs', 'search'],
};
