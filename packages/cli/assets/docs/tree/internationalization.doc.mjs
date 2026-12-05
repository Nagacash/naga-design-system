// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `naga docs internationalization`: the internationalization namespace.
 * Groups guides for quick-start locale setup, library integration, calendars,
 * and RTL + testing.
 */

/** @type {import('@nagadesign/cli/authoring').NamespaceDoc} */
export const docs = {
  type: 'namespace',
  name: 'internationalization',
  title: 'Internationalization',
  summary:
    'Set the active locale, load catalogs, coexist with your own i18n library, show other calendars, handle RTL, and test translations.',
  keywords: [
    'i18n',
    'internationalization',
    'locale',
    'translation',
    'RTL',
    'right-to-left',
    'language',
    'catalog',
  ],
  slots: {
    guides: {title: 'Guides', accepts: {kinds: ['generic']}},
  },
};
