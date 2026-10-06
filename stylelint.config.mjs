// Stylelint for all CSS in the workspace.
//
// Base: @primer/stylelint-config, the config Primer React lints its CSS Modules with.
// Checked against our needs (ADR 0001, CONTRIBUTING "Primer variables only"):
// - It fits: its primer/* rules reject hard-coded colors (primer/colors), spacing
//   (primer/spacing: padding, margin, top/right/bottom/left), font values
//   (primer/typography), borders and radii (primer/borders), and shadows
//   (primer/box-shadow), and suggest the matching Primitive. Ported files keep
//   Primer's own `stylelint-disable-next-line primer/...` comments, so they lint
//   exactly where Primer React allows an exception.
// - It also warns about custom properties that do not exist in @primer/primitives
//   (csstools/value-no-unknown-custom-properties), which catches typos in variable names.
// - Gap: it does not check sizes (width, height, ...), `gap`, `inset`, or `flex-basis`.
//   The `declaration-property-unit-disallowed-list` rule below closes that gap.
// - Its PascalCase class pattern does not fit our `pr-` prefix; replaced below.
// - Its scss, styled-components, and `.module.css` overrides do not apply to us.

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);

/** @type {import('stylelint').Config} */
export default {
  extends: ['@primer/stylelint-config'],
  // Ported files keep Primer React's disable comments verbatim, even where this
  // version of the config no longer needs them, so they stay diffable against the source.
  reportNeedlessDisables: false,
  rules: {
    // As in Primer React's own config: one type selector (svg, input, ...) is fine.
    'selector-max-type': 1,
    // Classes follow our prefix scheme: `.pr-Button`, `.pr-Button-ButtonContent` (CONTRIBUTING.md).
    'selector-class-pattern': [
      '^pr-[A-Z][A-Za-z0-9]*(-[A-Za-z0-9]+)*$',
      { resolveNestedSelectors: true },
    ],
    // Sizes and gaps must come from Primer variables, e.g. `var(--control-medium-size)`
    // or `var(--base-size-8)`. Percentages, `0`, and keywords stay allowed.
    'declaration-property-unit-disallowed-list': [
      {
        '/^(min-|max-)?(width|height|inline-size|block-size)$/': ['px', 'rem', 'em'],
        '/^(row-|column-)?gap$/': ['px', 'rem', 'em'],
        '/^inset/': ['px', 'rem', 'em'],
        '/^flex-basis$/': ['px', 'rem', 'em'],
      },
      { severity: 'error' },
    ],
    // Same as Primer's list, plus the motion Primitives (used by Spinner and transitions).
    'csstools/value-no-unknown-custom-properties': [
      true,
      {
        severity: 'warning',
        importFrom: [
          'base/size/size.css',
          'base/typography/typography.css',
          'base/motion/motion.css',
          'functional/size/border.css',
          'functional/size/breakpoints.css',
          'functional/size/radius.css',
          'functional/size/size.css',
          'functional/size/size-coarse.css',
          'functional/size/size-fine.css',
          'functional/size/viewport.css',
          'functional/spacing/space.css',
          'functional/typography/typography.css',
          'functional/motion/motion.css',
          'functional/themes/light.css',
        ]
          .map((file) => require.resolve(`@primer/primitives/dist/css/${file}`))
          // Ported Primer React properties that one of our files defines for another:
          // TextInputWrapper defines `--inner-action-size` for TextInputInnerAction (the Frame).
          .concat(
            fileURLToPath(
              new URL('projects/ngx-primer/internal/text-input-wrapper.css', import.meta.url),
            ),
          ),
      },
    ],
  },
  ignoreFiles: ['dist/**', 'node_modules/**', 'out-tsc/**', 'coverage/**'],
};
