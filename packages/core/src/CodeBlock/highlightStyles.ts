// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file highlightStyles.ts
 * @input The built-in syntax token rule from the theme engine
 * @output Injects ::highlight() CSS rules + fallback token values into the
 *   document head, inside the naga-base cascade layer
 * @position Shared utility; consumed by CodeBlock and CodeEditor
 *
 * SYNC: When modified, update:
 * - /packages/core/src/theme/domainTokens/syntaxTokens.ts (syntax color token names/defaults)
 */

import {syntaxFallbackRule} from '../theme/syntax/tokens';

/**
 * These provide colors when no theme explicitly sets --color-syntax-* tokens.
 * They sit in the naga-base layer. A theme's own syntax tokens and app CSS
 * on the same element override them. A page-root value does not reach inside
 * a Theme that sets Core color tokens.
 */
const FALLBACK_TOKENS = syntaxFallbackRule();

/**
 * Scoped ::highlight() rules — attached to the `code` element so the
 * browser only checks highlight ranges within code content, not the
 * entire document tree. Using `code::highlight()` instead of bare
 * `::highlight()` avoids expensive style recalc on every element.
 */
const HIGHLIGHT_STYLES = `
${FALLBACK_TOKENS}

.naga-code-block code::highlight(naga-keyword),
.naga-codeeditor code::highlight(naga-keyword) { color: var(--color-syntax-keyword); }
.naga-code-block code::highlight(naga-string),
.naga-codeeditor code::highlight(naga-string) { color: var(--color-syntax-string); }
.naga-code-block code::highlight(naga-comment),
.naga-codeeditor code::highlight(naga-comment) { color: var(--color-syntax-comment); }
.naga-code-block code::highlight(naga-number),
.naga-codeeditor code::highlight(naga-number) { color: var(--color-syntax-number); }
.naga-code-block code::highlight(naga-function),
.naga-codeeditor code::highlight(naga-function) { color: var(--color-syntax-function); }
.naga-code-block code::highlight(naga-type),
.naga-codeeditor code::highlight(naga-type) { color: var(--color-syntax-type); }
.naga-code-block code::highlight(naga-tag),
.naga-codeeditor code::highlight(naga-tag) { color: var(--color-syntax-tag); }
.naga-code-block code::highlight(naga-attribute),
.naga-codeeditor code::highlight(naga-attribute) { color: var(--color-syntax-attribute); }
.naga-code-block code::highlight(naga-property),
.naga-codeeditor code::highlight(naga-property) { color: var(--color-syntax-property); }
.naga-code-block code::highlight(naga-operator),
.naga-codeeditor code::highlight(naga-operator) { color: var(--color-syntax-operator); }
.naga-code-block code::highlight(naga-constant),
.naga-codeeditor code::highlight(naga-constant) { color: var(--color-syntax-constant); }
.naga-code-block code::highlight(naga-punctuation),
.naga-codeeditor code::highlight(naga-punctuation) { color: var(--color-syntax-punctuation); }
.naga-code-block code::highlight(naga-variable),
.naga-codeeditor code::highlight(naga-variable) { color: var(--color-syntax-variable); }

/* Span-based fallback classes — used when highlightMode='spans' or
   when the CSS Custom Highlight API is not available. */
.naga-token-keyword         { color: var(--color-syntax-keyword); }
.naga-token-string           { color: var(--color-syntax-string); }
.naga-token-comment         { color: var(--color-syntax-comment); }
.naga-token-number           { color: var(--color-syntax-number); }
.naga-token-function       { color: var(--color-syntax-function); }
.naga-token-type               { color: var(--color-syntax-type); }
.naga-token-tag                 { color: var(--color-syntax-tag); }
.naga-token-attribute     { color: var(--color-syntax-attribute); }
.naga-token-property       { color: var(--color-syntax-property); }
.naga-token-operator       { color: var(--color-syntax-operator); }
.naga-token-constant       { color: var(--color-syntax-constant); }
.naga-token-punctuation { color: var(--color-syntax-punctuation); }
.naga-token-variable       { color: var(--color-syntax-variable); }
`;

let inserted = false;

/**
 * Injects the ::highlight() CSS rules into the document <head>.
 * Safe to call multiple times — only injects once.
 */
export function ensureHighlightStyles(): void {
  if (inserted) {
    return;
  }
  if (typeof document === 'undefined') {
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-naga-highlight-styles', '');
  // An unlayered rule beats every layered rule, so the injected rules go in
  // the naga-base layer like the rest of Core's CSS. The order statement
  // comes first, so this sheet cannot declare naga-base before reset when
  // it loads before Core's stylesheet.
  style.textContent = `@layer reset, naga-base, naga-theme;\n@layer naga-base {\n${HIGHLIGHT_STYLES}\n}`;
  document.head.appendChild(style);
  inserted = true;
}

/**
 * Token types that map to highlight names.
 * Used to create CSS.highlights entries with the `naga-` prefix.
 */
export const TOKEN_TYPES = [
  'keyword',
  'string',
  'comment',
  'number',
  'function',
  'type',
  'tag',
  'attribute',
  'property',
  'operator',
  'constant',
  'punctuation',
  'variable',
] as const;
