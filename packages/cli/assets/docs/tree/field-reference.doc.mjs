// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file `naga docs authoring/field-reference`: every authoring schema, one
 * section each. `naga docs authoring <name>` reads one of them.
 *
 * Built from the self-docs colocated under packages/cli/authoring, so it cannot
 * drift from the schemas it describes. `naga doctor` names a self-doc this
 * guide cannot reach.
 */

import {buildAuthoringTopic} from '../../../foundation/discovery/authoring-self-docs.mjs';

/** @type {import('@nagadesign/cli/authoring').ReferenceDoc} */
export const docs = await buildAuthoringTopic();
