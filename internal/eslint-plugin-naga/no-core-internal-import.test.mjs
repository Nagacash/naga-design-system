// Copyright (c) Meta Platforms, Inc. and affiliates.

/**
 * @file no-core-internal-import.test.mjs
 */

import {RuleTester} from 'eslint';
import tseslint from 'typescript-eslint';
import rule from './no-core-internal-import.js';

// typescript-eslint's parser reads the JavaScript cases too, and gives the
// `typeof import('…')` case its TSImportType node.
const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    ecmaVersion: 2022,
    sourceType: 'module',
  },
});

const message = source =>
  `'${source}' is one of Core's internal subpaths, reserved for Naga's own packages (Core, Lab and Charts) and outside the compatibility promise. Use Core's public API instead.`;
const notAllowed = (source, allowed) =>
  `'${source}' is one of Core's internal subpaths that this package may not import. It may import only ${allowed}. Use Core's public API instead.`;

const CALENDAR = '@nagadesign/core/internal/calendar-system';
const allowCalendar = [{allow: [CALENDAR]}];
const deep = source =>
  `'${source}' reaches into Core's internal, gesture, motion or touch-support source, which is for Core and Lab only (architecture:react-component-runtime INV13). Use Core's public API instead.`;

ruleTester.run('no-core-internal-import', rule, {
  valid: [
    // Core's public subpaths stay open.
    {code: `import {List} from '@nagadesign/core/List';`},
    {code: `import {createReorderable} from '@nagadesign/core/reorderable';`},
    // A path that only contains the word is not the internal subpath.
    {code: `import {x} from '@nagadesign/core/internalization';`},
    {code: `import {x} from './internal/reorder';`},
    {code: `const core = require('@nagadesign/core/List');`},
    // A computed specifier is not a literal subpath.
    {code: `const m = require(name);`},
    {code: `const r = load('@nagadesign/core/internal/reorder');`},
    {code: `type T = typeof import('@nagadesign/core/reorderable');`},
    // Names that only start like the deep paths.
    {code: `import {x} from '@nagadesign/core/motionless';`},
    {code: `import {x} from '@nagadesign/core/gesturesKit';`},
    {code: `import {x} from '../core/src/gesturesKit/x';`},
    {code: `import {x} from '../core/src/internals/x';`},
    // A code sample in a string is not an import.
    {
      code: "const sample = `import {duration} from '@nagadesign/core/motion';`;",
    },
    // An allowed subpath, in every import form.
    {
      code: `import {useCalendarSystem} from '${CALENDAR}';`,
      options: allowCalendar,
    },
    {
      code: `import type {CalendarSystem} from '${CALENDAR}';`,
      options: allowCalendar,
    },
    {
      code: `export {useCalendarSystem} from '${CALENDAR}';`,
      options: allowCalendar,
    },
    {code: `const m = import('${CALENDAR}');`, options: allowCalendar},
    {code: `const m = require('${CALENDAR}');`, options: allowCalendar},
    {
      code: `type M = typeof import('${CALENDAR}');`,
      options: allowCalendar,
    },
  ],
  invalid: [
    {
      code: `import {useReorderSession} from '@nagadesign/core/internal/reorder';`,
      errors: [{message: message('@nagadesign/core/internal/reorder')}],
    },
    {
      code: `export {useReorderSession} from '@nagadesign/core/internal/reorder';`,
      errors: [{message: message('@nagadesign/core/internal/reorder')}],
    },
    {
      code: `export * from '@nagadesign/core/internal/touch';`,
      errors: [{message: message('@nagadesign/core/internal/touch')}],
    },
    {
      code: `const m = import('@nagadesign/core/internal/reorder');`,
      errors: [{message: message('@nagadesign/core/internal/reorder')}],
    },
    {
      code: `import '@nagadesign/core/internal';`,
      errors: [{message: message('@nagadesign/core/internal')}],
    },
    {
      code: `const touch = require('@nagadesign/core/internal/touch');`,
      errors: [{message: message('@nagadesign/core/internal/touch')}],
    },
    {
      code: `type Touch = typeof import('@nagadesign/core/internal/touch');`,
      errors: [{message: message('@nagadesign/core/internal/touch')}],
    },
    // The gesture core, motion and touch support, by package path...
    {
      code: `import {GestureArena} from '@nagadesign/core/gestures';`,
      errors: [{message: deep('@nagadesign/core/gestures')}],
    },
    {
      code: `import {createAnimator} from '@nagadesign/core/motion/animator';`,
      errors: [{message: deep('@nagadesign/core/motion/animator')}],
    },
    {
      code: `export * from '@nagadesign/core/gestures/PanGestureRecognizer';`,
      errors: [
        {message: deep('@nagadesign/core/gestures/PanGestureRecognizer')},
      ],
    },
    {
      code: `const m = import('@nagadesign/core/motion');`,
      errors: [{message: deep('@nagadesign/core/motion')}],
    },
    {
      code: `const motion = require('@nagadesign/core/motion');`,
      errors: [{message: deep('@nagadesign/core/motion')}],
    },
    {
      code: `type G = typeof import('@nagadesign/core/gestures');`,
      errors: [{message: deep('@nagadesign/core/gestures')}],
    },
    // ...and by a path into Core's source.
    {
      code: `import {touchModule} from '../../packages/core/src/touch-support/touchModule';`,
      errors: [
        {message: deep('../../packages/core/src/touch-support/touchModule')},
      ],
    },
    {
      code: `import {GestureArena} from '../../../packages/core/src/internal/touch';`,
      errors: [{message: deep('../../../packages/core/src/internal/touch')}],
    },
    // A template literal with no expressions names the module as a string
    // does.
    {
      code: 'const t = import(`@nagadesign/core/internal/touch`);',
      errors: [{message: message('@nagadesign/core/internal/touch')}],
    },
    {
      code: 'const t = require(`@nagadesign/core/internal/touch`);',
      errors: [{message: message('@nagadesign/core/internal/touch')}],
    },
    {
      code: `const g = require('../core/src/gestures/GestureArena');`,
      errors: [{message: deep('../core/src/gestures/GestureArena')}],
    },
    {
      code: `type M = typeof import('../../core/src/motion/spring');`,
      errors: [{message: deep('../../core/src/motion/spring')}],
    },
    // An allow list admits only its exact subpaths.
    {
      code: `import {useReorderSession} from '@nagadesign/core/internal/reorder';`,
      options: allowCalendar,
      errors: [
        {
          message: notAllowed(
            '@nagadesign/core/internal/reorder',
            `'${CALENDAR}'`,
          ),
        },
      ],
    },
    {
      code: `import '@nagadesign/core/internal';`,
      options: allowCalendar,
      errors: [
        {message: notAllowed('@nagadesign/core/internal', `'${CALENDAR}'`)},
      ],
    },
    {
      code: `import {x} from '${CALENDAR}/extra';`,
      options: allowCalendar,
      errors: [{message: notAllowed(`${CALENDAR}/extra`, `'${CALENDAR}'`)}],
    },
    // The allow list never opens Core's source or its gesture and motion
    // entries.
    {
      code: `import {useCalendarSystem} from '../../core/src/internal/calendar-system';`,
      options: allowCalendar,
      errors: [{message: deep('../../core/src/internal/calendar-system')}],
    },
    {
      code: `import {createAnimator} from '@nagadesign/core/motion/animator';`,
      options: allowCalendar,
      errors: [{message: deep('@nagadesign/core/motion/animator')}],
    },
    {
      code: `import {GestureArena} from '@nagadesign/core/gestures';`,
      options: allowCalendar,
      errors: [{message: deep('@nagadesign/core/gestures')}],
    },
  ],
});
