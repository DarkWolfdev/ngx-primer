# ngx-primer

## 0.1.1

### Patch Changes

- 1925c60: No changes to the package. This release is the first one published through npm Trusted Publishing.

## 0.1.0

### Minor Changes

- e468524: First release: Angular components for GitHub's design system Primer, ported from Primer React 38.40.0. Every Component is `experimental`.

  - **Styles:** `ngx-primer/styles/all.css` (Base Styles plus the `light` and `dark` Themes), `ngx-primer/styles/base.css`, and one file per Theme of `@primer/primitives` 11 in `ngx-primer/styles/themes/` (all 14 Themes).
  - **Theming** (`ngx-primer/theme`): `providePrimerTheme()` sets the Color Mode and the light and dark Theme on the root element, also in server-rendered HTML; `PrThemeService` switches them at runtime through signals and exposes the resolved Color Mode, which follows `prefers-color-scheme` in Color Mode `auto`.
  - **Localization** (`ngx-primer/i18n`): English Built-in strings, overridable for the whole app or a part of it with `providePrimerI18n()` and per instance through an input.
  - **Octicons** (`ngx-primer/octicons`): `<pr-octicon>` and one typed, tree-shakeable constant per Octicon (`CheckIcon`, …).
  - **Components**, each in its own entry point: Button (`button[prButton]`, `a[prButton]`) with visuals, counter, and loading state; IconButton; Link; Text; Heading; Label; CounterLabel; Avatar; Spinner; Banner.
  - **Forms**, working with Reactive Forms, Template-driven Forms, and Signal Forms: Form Control (`<pr-form-control>` with label, Caption, Validation Message, and Leading Visual, wired to its field), TextInput (`input[prTextInput]`, and the Frame `<pr-text-input>` for Leading Visual, Trailing Visual, and Trailing Action), Textarea, Select, Checkbox (including the indeterminate state), Radio, CheckboxGroup, and RadioGroup (with its own form value).
  - Standalone, `OnPush`, zoneless, and SSR- and hydration-safe. Every docs example is checked with axe against WCAG 2.2 AA in all 14 Themes (one documented exception: Primer's `dark_dimmed` accent, danger, and similar foreground colors stay below 4.5:1).
