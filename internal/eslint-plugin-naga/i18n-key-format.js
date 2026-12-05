// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file i18n-key-format.js
 * @description Enforce catalog-key naming conventions for
 * `t('@naga.<path>')` calls and `i18nKey: '@naga.<path>'` config
 * fields. Complements `no-hardcoded-i18n-string`: the sibling rule
 * enforces WHERE strings go (through the catalog), and this rule
 * enforces WHAT the catalog keys look like.
 *
 * Naga catalog keys are dot-separated paths under the `@naga.`
 * namespace, e.g. `@naga.pagination.next` or
 * `@naga.powersearch.operator.isAnyOf`. Every path segment must be
 * camelCase — no snake_case, no PascalCase, no kebab-case. camelCase
 * is the ecosystem-dominant convention (React Aria, MUI X, Ant Design,
 * Ark UI all camelCase) and matches JS identifier conventions so the
 * key body can lift straight into a props / config field name.
 *
 * The rule flags:
 *
 *   1. Naga-namespaced string literal arguments to any `t(...)` /
 *      `translator(...)` / `useTranslator()(...)` call.
 *   2. Naga-namespaced string literal values assigned to an
 *      `i18nKey` property.
 *
 * Only `@naga.` keys are checked — third-party namespaces are left
 * to their owners to enforce.
 *
 * Good:
 *   t('@naga.pagination.next')
 *   t('@naga.powersearch.operator.isAnyOf')
 *   {key: 'is_any_of', i18nKey: '@naga.powersearch.operator.isAnyOf'}
 *
 * Bad:
 *   t('@naga.pagination.NEXT')          // SCREAMING is not camelCase
 *   t('@naga.power_search.operator')    // snake_case segment
 *   t('@naga.PowerSearch.operator')     // PascalCase segment
 *   t('@naga.power-search.operator')    // kebab-case segment
 *   t('naga.pagination.next')           // missing @ prefix — resolver
 *                                         // looks up '@naga.<key>'
 *                                         // literally so this misses.
 *   t('@naga.pagination')               // no leaf key (must be
 *                                         // @naga.<component>.<key>+)
 */

const NAGA_KEY_PATTERN = /^@naga\.[^ ]+$/;

/**
 * A path segment is camelCase when it:
 *   - starts with a lowercase letter
 *   - contains only letters and digits (no `_`, `-`, no whitespace)
 *   - is not entirely uppercase (`URL` is fine as a suffix but `URL` on
 *     its own would fail the lowercase-start check anyway)
 */
const CAMEL_CASE_SEGMENT = /^[a-z][a-zA-Z0-9]*$/;

/**
 * Check if a full naga catalog key is well-formed.
 * Returns { ok: true } or { ok: false, reason: string }.
 */
function checkKey(key) {
  if (!NAGA_KEY_PATTERN.test(key)) {
    return {
      ok: false,
      reason:
        'Naga catalog keys must match `@naga.<segment>(.<segment>)+` with no whitespace.',
    };
  }
  const segments = key.slice('@naga.'.length).split('.');
  if (segments.length < 2) {
    return {
      ok: false,
      reason:
        'Naga catalog keys need at least two segments after `@naga.` (component + leaf, e.g. `@naga.pagination.next`).',
    };
  }
  for (const segment of segments) {
    if (!segment) {
      return {ok: false, reason: 'Empty path segment (double dot?).'};
    }
    if (!CAMEL_CASE_SEGMENT.test(segment)) {
      return {
        ok: false,
        reason: `Path segment \`${segment}\` is not camelCase. Use \`camelCase\` — no snake_case, PascalCase, or kebab-case.`,
      };
    }
  }
  return {ok: true};
}

/** Names of translator functions we recognize as call targets. */
const TRANSLATOR_CALL_NAMES = new Set(['t', 'translator', 'translate']);

function isTranslatorCall(node) {
  // Direct: t('@naga.foo.bar')
  if (node.callee.type === 'Identifier') {
    return TRANSLATOR_CALL_NAMES.has(node.callee.name);
  }
  // Member: some.thing.t('...') — check the final property
  if (
    node.callee.type === 'MemberExpression' &&
    !node.callee.computed &&
    node.callee.property.type === 'Identifier'
  ) {
    return TRANSLATOR_CALL_NAMES.has(node.callee.property.name);
  }
  return false;
}

function getStringArg(node) {
  const first = node.arguments[0];
  if (!first) return null;
  if (first.type === 'Literal' && typeof first.value === 'string') {
    return {value: first.value, node: first};
  }
  return null;
}

const rule = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Enforce camelCase path segments for @naga.* i18n catalog keys',
      category: 'Best Practices',
      recommended: true,
    },
    messages: {
      badKey: 'Malformed naga catalog key {{key}}. {{reason}}',
    },
    schema: [],
  },
  create(context) {
    function reportIfBad(strValue, node) {
      // Enforce anything that clearly targets the naga namespace — with
      // or without the `@` prefix. A missing `@` is a real bug (the
      // runtime resolver looks up `@naga.<key>` literally); silently
      // skipping the check means the string routes through the catalog
      // but never hits a key. Third-party namespaces (`@myapp.*`,
      // `@company.*`) are still their owner's concern; we only recognize
      // naga.
      const isNagaKey =
        strValue.startsWith('@naga.') || strValue.startsWith('naga.');
      if (!isNagaKey) return;
      const result = checkKey(strValue);
      if (result.ok) return;
      context.report({
        node,
        messageId: 'badKey',
        data: {key: JSON.stringify(strValue), reason: result.reason},
      });
    }

    return {
      // 1. t('@naga.foo.bar') / translator('@naga.foo.bar')
      CallExpression(node) {
        if (!isTranslatorCall(node)) return;
        const arg = getStringArg(node);
        if (arg === null) return;
        reportIfBad(arg.value, arg.node);
      },

      // 2. Object property `i18nKey: '@naga.foo.bar'`
      Property(node) {
        if (node.computed || node.shorthand) return;
        const name =
          node.key.type === 'Identifier'
            ? node.key.name
            : node.key.type === 'Literal'
            ? node.key.value
            : null;
        if (name !== 'i18nKey') return;
        if (
          node.value.type !== 'Literal' ||
          typeof node.value.value !== 'string'
        )
          return;
        reportIfBad(node.value.value, node.value);
      },
    };
  },
};

export default rule;
