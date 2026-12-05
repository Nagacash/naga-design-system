// Copyright (c) Meta Platforms, Inc. and affiliates.

import {describe, expect, it} from 'vitest';
import manifest from '../index.mjs';
import transform from '../migrate-naga-theme-selectors-to-data-attrs.mjs';
import {
  V054_THEME_SELECTOR_DYNAMIC_AXES,
  V054_THEME_SELECTOR_TARGETS,
} from '../migrate-naga-theme-selectors-v0.5.4-data.mjs';

function apply(source, path = 'styles.css') {
  return transform({source, path}, {}) ?? source;
}

describe('migrate-naga-theme-selectors-to-data-attrs', () => {
  it('carries the complete frozen v0.5.4 runtime inventory', () => {
    expect(Object.keys(V054_THEME_SELECTOR_TARGETS)).toHaveLength(186);
    expect(
      Object.values(V054_THEME_SELECTOR_TARGETS).reduce(
        (count, tokens) => count + Object.keys(tokens).length,
        0,
      ),
    ).toBe(988);
    expect(Object.keys(V054_THEME_SELECTOR_DYNAMIC_AXES).sort()).toEqual([
      'code-block',
      'code-block-header',
      'code-block-title',
      'codeblock',
      'codeblock-header',
      'codeblock-title',
      'grid',
      'metadata-list',
      'outline-item',
    ]);
  });

  it('preserves the old class arm while adding unique reflected attributes', () => {
    const input = `.naga-button.primary.sm:hover { color: red; }
.naga-heading.level-2 { margin: 0; }
.naga-switch.checked { opacity: 1; }`;

    const output = apply(input);
    expect(output).toContain(
      '.naga-button:is(.primary,[data-variant="primary"]):is(.sm,[data-size="sm"]):hover',
    );
    expect(output).toContain(
      '.naga-heading:is(.level-2,[data-level="2"])',
    );
    expect(output).toContain(
      '.naga-switch:is(.checked,[data-checked="checked"])',
    );
  });

  it('preserves nested at-rules, selector lists, combinators, and pseudo-elements', () => {
    const input = `@media (hover: hover) {
  @scope (.app) {
    .naga-card.muted > .naga-button.ghost::before,
    .naga-progressbar.success { color: red; }
  }
}`;

    const output = apply(input);
    expect(output).toContain(
      '.naga-card:is(.muted,[data-variant="muted"])',
    );
    expect(output).toContain(
      '.naga-button:is(.ghost,[data-variant="ghost"])::before',
    );
    expect(output).toContain(
      '.naga-progressbar:is(.success,[data-variant="success"])',
    );
    expect(output).toContain('@media (hover: hover)');
    expect(output).toContain('@scope (.app)');
  });

  it('migrates target/value relationships across functional pseudos', () => {
    const output = apply(`:is(.naga-button.primary, .naga-card.muted) {}
.naga-button:not(.primary) {}
.naga-button:is(.primary) {}
:is(.naga-button).primary {}
.wrapper:has(.naga-button.primary) {}
.naga-button:is(.wrapper .primary) {}
:is(.naga-button):not(.primary) {}
:is(.naga-button):where(.primary) {}
:not(.naga-button).primary {}
:not(:not(.naga-button)).primary {}
:nth-child(2n of .naga-button).primary {}
:is(.naga-button, .other).primary {}
:where(.naga-button, .other).primary {}
:is(.naga-button, .other):not(.primary) {}
:is(.naga-button, .other):where(.primary) {}
.naga-button:nth-child(2n of .primary) {}
:is(.naga-button):nth-child(2n of .primary) {}
.naga-button:nth-child(2n of :is(.primary)) {}
.naga-button:nth-last-child(2n of .primary) {}
.naga-banner-icon:is(.info,[data-status="info"],.naga-icon.accent) {}`);

    expect(output).toContain(
      '.naga-button:is(.primary,[data-variant="primary"])',
    );
    expect(output).toContain(
      '.naga-card:is(.muted,[data-variant="muted"])',
    );
    expect(output).toContain(
      '.naga-button:not(:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      '.naga-button:is(:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':is(.naga-button):is(.primary,[data-variant="primary"])',
    );
    expect(output).toContain(
      '.wrapper:has(.naga-button:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      '.naga-button:is(.wrapper :is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':is(.naga-button):not(:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':is(.naga-button):where(:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':not(.naga-button):is(.primary,:where(.naga-button)[data-variant="primary"])',
    );
    expect(output).toContain(
      ':not(:not(.naga-button)):is(.primary,:where(.naga-button)[data-variant="primary"])',
    );
    expect(output).toContain(
      ':nth-child(2n of .naga-button):is(.primary,[data-variant="primary"])',
    );
    expect(output).toContain(
      ':is(.naga-button, .other):is(.primary,:where(.naga-button)[data-variant="primary"])',
    );
    expect(output).toContain(
      ':where(.naga-button, .other):is(.primary,:where(.naga-button)[data-variant="primary"])',
    );
    expect(output).toContain(
      ':is(.naga-button, .other):not(:is(.primary,:where(.naga-button)[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':is(.naga-button, .other):where(:is(.primary,:where(.naga-button)[data-variant="primary"]))',
    );
    expect(output).toContain(
      '.naga-button:nth-child(2n of :is(.primary,:where(.naga-button)[data-variant="primary"]))',
    );
    expect(output).toContain(
      ':is(.naga-button):nth-child(2n of :is(.primary,:where(.naga-button)[data-variant="primary"]))',
    );
    expect(output).toContain(
      '.naga-button:nth-child(2n of :is(:is(.primary,:where(.naga-button)[data-variant="primary"])))',
    );
    expect(output).toContain(
      '.naga-button:nth-last-child(2n of :is(.primary,:where(.naga-button)[data-variant="primary"]))',
    );
    expect(output).toContain(
      '.naga-banner-icon:is(.info,[data-status="info"],.naga-icon:is(.accent,[data-color="accent"]))',
    );
    expect(apply(output)).toBe(output);
  });

  it('migrates selector groups in @scope preludes', () => {
    const output = apply(
      '@scope (.naga-button.primary) to (.naga-card:not(.muted)) { .child {} }',
    );

    expect(output).toContain(
      '@scope (.naga-button:is(.primary,[data-variant="primary"]))',
    );
    expect(output).toContain(
      'to (.naga-card:not(:is(.muted,[data-variant="muted"])))',
    );
  });

  it('inherits parent targets for same-element native CSS nesting', () => {
    const output = apply(`.naga-button {
  &.primary { color: red; }
  & .primary { color: blue; }
}
:is(.naga-button, .other) {
  &.primary { color: green; }
}`);

    expect(output).toContain(
      '&:is(.primary,[data-variant="primary"]) { color: red; }',
    );
    expect(output).toContain('& .primary { color: blue; }');
    expect(output).toContain(
      '&:is(.primary,:where(.naga-button)[data-variant="primary"]) { color: green; }',
    );
    expect(apply(output)).toBe(output);
  });

  it('handles reversed, attribute-separated, and pseudo-separated classes', () => {
    const output = apply(`.primary.naga-button,
.naga-button[data-test].primary,
.naga-button:hover.primary { color: red; }`);

    expect(output).toContain(
      ':is(.primary,[data-variant="primary"]).naga-button',
    );
    expect(output).toContain(
      '.naga-button[data-test]:is(.primary,[data-variant="primary"])',
    );
    expect(output).toContain(
      '.naga-button:hover:is(.primary,[data-variant="primary"])',
    );
  });

  it('migrates escaped fractional class tokens without corrupting the value', () => {
    expect(apply('.naga-grid.gap-0\\.5 { gap: 2px; }')).toContain(
      '.naga-grid:is(.gap-0\\.5,[data-gap="0.5"])',
    );
  });

  it('never rewrites comments or declaration string values', () => {
    const input = `/* Old example: .naga-button.primary */
.example { content: ".naga-button.primary"; }
.naga-button.primary { color: red; }`;
    const output = apply(input);

    expect(output).toContain('/* Old example: .naga-button.primary */');
    expect(output).toContain('content: ".naga-button.primary"');
    expect(output).toContain(
      '.naga-button:is(.primary,[data-variant="primary"])',
    );
  });

  it('keeps consumer className matching while adding the prop attribute arm', () => {
    const output = apply(
      '.naga-button.primary.my-consumer-class { color: red; }',
    );

    expect(output).toContain(
      '.naga-button:is(.primary,[data-variant="primary"]).my-consumer-class',
    );
    expect(output).toContain('.primary');
    expect(output).not.toContain('TODO(naga upgrade)');
  });

  it('preserves every old match for a value shared by multiple prop axes', () => {
    const output = apply('.naga-grid.center { place-content: center; }');

    expect(output).toContain(
      '.naga-grid:is(.center,[data-align="center"],[data-justify="center"])',
    );
    expect(output).toContain('.center');
    expect(output).not.toContain('TODO(naga upgrade)');
  });

  it('leaves unknown custom values and unqualified classes unchanged', () => {
    const output = apply(
      '.naga-button.brand { color: red; }\n.primary { color: blue; }',
    );

    expect(output).toContain('.naga-button.brand');
    expect(output).toContain('.primary { color: blue; }');
    expect(output).not.toContain('TODO(naga upgrade)');
  });

  it('ignores JavaScript and TypeScript rather than rewriting quoted strings', () => {
    const source = 'const selector = ".naga-button.primary";';
    expect(apply(source, 'selectors.ts')).toBe(source);
    expect(apply(source, 'selectors.js')).toBe(source);
  });

  it('leaves repeated target classes unchanged for specificity', () => {
    const input =
      '.naga-app-shell-sidenav.naga-app-shell-sidenav { width: 20rem; }';
    expect(apply(input)).toBe(input);
  });

  it.each([
    [
      '.naga-avatar-group.lg',
      '.naga-avatar-group:is(.lg,[data-size="lg"])',
    ],
    [
      '.naga-chat-message-bubble.assistant',
      '.naga-chat-message-bubble:is(.assistant,[data-sender="assistant"])',
    ],
    [
      '.naga-toolbar.md',
      '.naga-toolbar:is(.md,[data-size="md"])',
    ],
    [
      '.naga-code-block.javascript',
      '.naga-code-block:is(.javascript,[data-language="javascript"])',
    ],
    [
      '.naga-grid.columns-3',
      '.naga-grid:is(.columns-3,[data-columns="3"])',
    ],
    [
      '.naga-outline-item.level-9',
      '.naga-outline-item:is(.level-9,[data-level="9"])',
    ],
    [
      '.naga-metadata-list.columns-5',
      '.naga-metadata-list:is(.columns-5,[data-columns="5"])',
    ],
    [
      '.naga-alert-dialog.standard',
      '.naga-alert-dialog:is(.standard,[data-variant="standard"])',
    ],
    [
      '.naga-chat-send-button.primary',
      '.naga-chat-send-button:is(.primary,[data-variant="primary"])',
    ],
    [
      '.naga-input-clear-icon.secondary',
      '.naga-input-clear-icon:is(.secondary,[data-color="secondary"])',
    ],
    [
      '.naga-dropdown-menu-divider.horizontal',
      '.naga-dropdown-menu-divider:is(.horizontal,[data-orientation="horizontal"])',
    ],
    [
      '.naga-list-item.spacious',
      '.naga-list-item:is(.spacious,[data-density="spacious"])',
    ],
    [
      '.naga-selectable-card.false',
      '.naga-selectable-card:is(.false,[data-selected="false"])',
    ],
    [
      '.naga-selector-check.disabled',
      '.naga-selector-check:is(.disabled,[data-color="disabled"],[data-disabled="disabled"])',
    ],
  ])('covers the exact v0.5.4 callsite mapping %s', (input, expected) => {
    expect(apply(`${input} { color: red; }`)).toContain(expected);
  });

  it('combines static and dynamic candidates from the same v0.5.4 token', () => {
    expect(apply('.naga-code-block.sm {}')).toContain(
      '.naga-code-block:is(.sm,[data-size="sm"],[data-language="sm"])',
    );
  });

  it('preserves both possible language values for digit-prefixed legacy tokens', () => {
    expect(apply('.naga-code-block.language-123 {}')).toContain(
      '.naga-code-block:is(.language-123,[data-language="language-123"],[data-language="123"])',
    );
  });

  it('does not invent attributes for classes v0.5.4 never emitted', () => {
    const input = `.naga-toolbar.size {}
.naga-resize-handle.horizontal {}`;
    expect(apply(input)).toBe(input);
  });

  it.each([
    [
      '.naga-text.code',
      '.naga-text:is(.code,[data-type="code"])',
    ],
    [
      '.naga-layout.fill',
      '.naga-layout:is(.fill,[data-height="fill"])',
    ],
    [
      '.naga-side-nav-item.selected',
      '.naga-side-nav-item:is(.selected,[data-selected="selected"])',
    ],
    [
      '.naga-radio-list.horizontal',
      '.naga-radio-list:is(.horizontal,[data-orientation="horizontal"])',
    ],
    [
      '.naga-top-nav-item.selected',
      '.naga-top-nav-item:is(.selected,[data-selected="selected"])',
    ],
    [
      '.naga-segmented-control-item.selected',
      '.naga-segmented-control-item:is(.selected,[data-selected="selected"])',
    ],
  ])('rewrites the real-world mapping %s', (input, expected) => {
    expect(apply(`${input} { color: red; }`)).toContain(expected);
  });

  it('is byte-idempotent after behavior-preserving migrations', () => {
    const input = `.naga-button.primary.my-class { color: red; }
.naga-grid.center { place-content: center; }`;
    const once = apply(input);
    expect(apply(once)).toBe(once);
  });

  it('is a normal, non-optional next-release transform', () => {
    const entry = manifest.find(
      candidate =>
        candidate.name === 'migrate-naga-theme-selectors-to-data-attrs',
    );
    expect(entry).toBeDefined();
    expect(entry?.optional).not.toBe(true);
  });
});
