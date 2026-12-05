// Copyright (c) Meta Platforms, Inc. and affiliates.

import {describe, it, expect} from 'vitest';
import {
  NAMESPACE,
  classPrefix,
  dataAttrNamespace,
  cssVarNamespace,
  stableClassName,
  dataAttr,
  cssVar,
} from './naming';

describe('naming constants', () => {
  it('exposes the namespace prefix', () => {
    expect(NAMESPACE).toBe('naga');
  });

  it('derives per-surface prefixes from the namespace', () => {
    expect(classPrefix).toBe('naga');
    expect(dataAttrNamespace).toBe('naga');
    expect(cssVarNamespace).toBe('naga');
  });
});

describe('stableClassName', () => {
  it('builds namespace class tokens', () => {
    expect(stableClassName('button')).toBe('naga-button');
    expect(stableClassName('card')).toBe('naga-card');
  });
});

describe('dataAttr', () => {
  it('builds namespace data attribute names', () => {
    expect(dataAttr('theme')).toBe('data-naga-theme');
    expect(dataAttr('media')).toBe('data-naga-media');
  });
});

describe('cssVar', () => {
  it('builds namespace custom property names', () => {
    expect(cssVar('card-padding')).toBe('--naga-card-padding');
  });
});
