# Angular Primer

A public Angular component library that recreates GitHub's design system Primer (https://primer.style/). Not affiliated with GitHub.

## Language

### Foundation

**Primer**:
GitHub's design system as a whole: guidelines, tokens, icons, and implementations. Never refers to our library.
_Avoid_: Primer CSS (a single package that is now only minimally maintained)

**Reference Implementation**:
Primer React, the implementation our Components follow for names, variants, and behavior. When it conflicts with the guidelines on primer.style, the guidelines win.
_Avoid_: template, original

**Primitives**:
Primer's design tokens (color, spacing, size, typography, motion) as named values. We adopt them unchanged and define none of our own.
_Avoid_: variables, design variables

**Theme**:
A complete set of color-related Primitives, e.g. `light`, `dark`, `dark_dimmed`, `light_high_contrast`.
_Avoid_: skin, palette

**Color Mode**:
The choice between light, dark, or auto (follow the system setting). A Color Mode selects between one light and one dark Theme.
_Avoid_: Theme (a Color Mode is not a Theme)

**Base Styles**:
The global foundational styles (font, text color, line height, background) that all Components build on.
_Avoid_: reset, global styles

**Octicon**:
An icon from GitHub's Octicons icon set.
_Avoid_: icon (generic), glyph

**Behavior**:
Framework-independent interaction logic from Primer (focus zone, focus trap, anchored positioning) used by Components.
_Avoid_: utility, helper

### Components

**Component**:
A building block of the library that corresponds to the Component of the same name in the Reference Implementation (Button, Banner, FormControl, …).
_Avoid_: widget, control

**Variant**:
The semantic flavor of a Component, e.g. `primary`, `danger`, `invisible` on Button.
_Avoid_: type, kind, style

**Size**:
The size step of a Component (`small`, `medium`, `large`).
_Avoid_: scale, dimension

**Form Control**:
The Component that binds an input together with its label, Caption, and Validation Message into one accessible unit. Distinct from Angular's `FormControl` in `@angular/forms`, which models a field's value.
_Avoid_: form field, field wrapper

**Field**:
The form element inside a Form Control: a native `<input>`, `<textarea>`, or `<select>` carrying one of our form Directives (`prTextInput`, …) or the Select Component (`prSelect`). The Form Control labels and describes it, and reads its required and disabled state.
_Avoid_: control (Angular's form model), input (only one kind of Field)

**Caption**:
Help text below the label of a Form Control, a CheckboxGroup, or a RadioGroup.
_Avoid_: hint, description, help text

**Validation Message**:
The success or error message of a Form Control, a CheckboxGroup, or a RadioGroup.
_Avoid_: error, error message

**Leading Visual / Trailing Visual**:
An Octicon, Avatar, or similar placed before or after a Component's main content.
_Avoid_: icon slot, prefix/suffix

**Trailing Action**:
The last item of a Button or a framed text field, after its Trailing Visual. On a Button, an Octicon that hints at what the Button does, e.g. a triangle on a Button that opens a menu. On a text field in a Frame, an IconButton that acts on the field, e.g. one that clears it.
_Avoid_: trailing icon, dropdown arrow

**Frame**:
The element Component `<pr-text-input>` around an `<input prTextInput>` that adds a Leading Visual, Trailing Visual, or Trailing Action. The Frame draws the field's border, background, and focus ring; the input inside it is unstyled. A Field without a Frame is fully styled on its own.
_Avoid_: wrapper (Primer React's name for its internal `<span>`)

**Counter**:
A count shown after a Button's label, rendered as a CounterLabel, e.g. the number of watchers.
_Avoid_: badge, count bubble

**Built-in string**:
A text a Component renders on its own, such as the label of the Banner's dismiss button or the Spinner's screen reader text. It has an English default, can be overridden app-wide with `providePrimerI18n`, and per instance with an input of the same name.
_Avoid_: label (a Form Control's label is something else), message, translation

**Status**:
Our API stability promise for a Component: `experimental` (API may change) or `stable` (covered by SemVer). Independent of the status Primer itself assigns.
_Avoid_: maturity, alpha/beta

**Primer status**:
The status Primer assigns to a Component in the Reference Implementation (`alpha`, `beta`, `stable`, `deprecated`, …): the `status` in Primer React's Component metadata at the Port Baseline. Shown in the docs for information only; it can differ from the label on primer.style.
_Avoid_: upstream status, maturity

### Porting

**Port**:
The transfer of a Component from the Reference Implementation into our library, including styles and behavior.
_Avoid_: migration, rewrite

**Port Baseline**:
The version of the Reference Implementation a Component was last ported from.
_Avoid_: upstream version, source version

**Port Drift**:
The changes made to a Component in the Reference Implementation since its Port Baseline.
_Avoid_: upstream diff, backlog

**Port Manifest**:
The machine-readable record of every Component's Port Baseline, the CSS Modules it ports, and its entries in the Reference Implementation's Component metadata: one `port.json` per Component, next to its sources. It also holds the Component's Status, Primer status, and Reference Implementation link, and is the single source the docs read them from.
_Avoid_: port config, mapping

**Reference Story**:
The story in the Reference Implementation's Storybook that shows the same as one of our docs examples, at the Port Baseline. Recorded per example as `referenceStory`.
_Avoid_: counterpart, reference example

**Reference Comparison**:
The manual, semi-automated run that renders every docs example next to its Reference Story in the same Theme and viewport and reports how far the screenshots differ. It informs reviews and never fails a build.
_Avoid_: visual diff, Primer screenshot check

### Docs and testing

**Docs Shell**:
The frame of the docs app around every page except the bare example pages: the header (product name, section links, Theme menu), the navigation (Guides, Components), and the main area with the page in a centered column.
_Avoid_: layout, chrome (both also mean other things)

**Seam**:
One of the places where the project's tests attach to the code. Seam 1: unit and component tests (Vitest, Testing Library) through the public entry points. Seam 2: end-to-end tests (Playwright, axe, screenshots) against the prerendered docs app. Seam 3: tests of the repo's Node scripts (`node:test`), such as Port Drift and the docs registry.
_Avoid_: test layer, test level
