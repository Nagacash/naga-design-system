// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file i18n.ts
 * @input Uses the TranslatorFn type
 * @output Exports reactionDescription
 * @position Localized names for the Comments family's default reactions
 *
 * SYNC: When modified, update these files to stay in sync:
 * - /packages/lab/src/Comments/types.ts (DEFAULT_COMMENT_REACTIONS)
 * - /packages/core/locales/en.json (@naga.comments.reaction*)
 */

import type {TranslatorFn} from '@nagadesign/core/i18n';
import type {CommentReactionOption} from './types';

/* Catalog keys for the names of DEFAULT_COMMENT_REACTIONS, by reaction key. */
const DEFAULT_REACTION_NAME_KEYS: Readonly<Record<string, string>> = {
  like: '@naga.comments.reactionLike',
  love: '@naga.comments.reactionLove',
  laugh: '@naga.comments.reactionLaugh',
  wow: '@naga.comments.reactionWow',
  sad: '@naga.comments.reactionSad',
  celebrate: '@naga.comments.reactionCelebrate',
};

/**
 * A reaction's human-readable name: the host's `description`, else the
 * localized name of a default reaction, else its glyph.
 */
export function reactionDescription(
  t: TranslatorFn,
  reaction: Pick<CommentReactionOption, 'key' | 'label' | 'description'>,
): string {
  if (reaction.description != null && reaction.description !== '') {
    return reaction.description;
  }
  const key = DEFAULT_REACTION_NAME_KEYS[reaction.key];
  return key != null ? t(key) : reaction.label;
}
