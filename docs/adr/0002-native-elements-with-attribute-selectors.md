# Components on native elements via attribute selectors

Where Primer React wraps a native element (`<Button>`, `<TextInput>`, `<Link>`), our Component is applied directly to the native element: `<button prButton variant="primary">` instead of `<pr-button>`. This keeps native semantics, focus, form behavior, and every native attribute without having to forward them. Because attribute _directives_ cannot carry styles in Angular, these are components with attribute selectors (as Angular Material does with `button[mat-button]`), using `ViewEncapsulation.None`, stable prefixed classes (`.pr-Button`), and Variant/Size as data attributes, mirroring Primer React. Element selectors (`<pr-banner>`) are used only where no native counterpart exists.

## Considered Options

- Wrapper components as in Primer React (`<pr-button>`): closer to the Reference Implementation, but attributes, ARIA, and form behavior must be forwarded, and the DOM gains an extra host element.
- Headless + styled (like Angular CDK or spartan): a significantly larger and different project.

## Addendum: form elements are Directives with a style loader

Status: accepted (milestone 1, with the first form Component, TextInput).

The decision above holds for form elements, but the mechanics differ. `<input>` is a void element, and `<input>`, `<textarea>`, and `<select>` cannot take a template, so a Component on them would gain nothing. Form elements therefore get attribute **Directives**: `<input prTextInput>`, `<textarea prTextarea>`, `<select prSelect>`, `<input type="checkbox" prCheckbox>`, `<input type="radio" prRadio>`.

- **Styles:** Directives cannot carry styles. Each one loads its ported CSS through an internal style loader: an empty Component with `ViewEncapsulation.None` and a unique selector, created once per application and never rendered, as in Angular CDK's private `_CdkPrivateStyleLoader`. Its styles land in the document `<head>` exactly once, also during server rendering; hydration adopts the server's `<style>`. The loader and styles shared by several Directives live in the entry point `ngx-primer/internal`, which is not public API (no docs page, no SemVer guarantee); entry points import it as `ngx-primer/internal` because ng-packagr does not allow relative imports across entry points.
- **Forms:** the Directives add no `ControlValueAccessor`. Reactive Forms, Template-driven Forms, and Signal Forms bind the native element through Angular's own value accessors and field binding. A Directive on a form element must not declare a `value` or `checked` model, which would turn the element into a custom control for both `[formField]` and `NgControl`.
- **Frame for visuals:** Primer React draws a text field's border, background, and focus ring on a wrapper `<span>` around the native input, which also holds Leading Visual, Trailing Visual, and Trailing Action. A bare `<input prTextInput>` is fully styled and usable on its own: it carries the wrapper's classes and data attributes itself. For visuals, the element Component `<pr-text-input>` (the frame) wraps a projected `<input prTextInput>`; the frame then takes the wrapper's styles, and the input inside is unstyled, as in Primer React.

### Considered Options

- Components with attribute selectors on form elements (as for `button[prButton]`): it would carry the styles itself, but its template would be empty or a bare `<ng-content />`, and a template on a void element is misleading. A Directive with the style loader gives the same result.
- Wrapper Components only (`<pr-text-input>` always required): closer to Primer React's DOM, but every native attribute, ARIA attribute, and form binding would have to be forwarded to an inner input.
- Global CSS only (`ngx-primer/styles/forms.css`): no loader needed, but apps would have to include an extra stylesheet, and styles would no longer ship with the Component.

## Addendum: styles shared by Components

Status: accepted (milestone 1, with the complete Button).

Styles that several Components share are not attached with `styleUrl` to one of them: that would duplicate them in every Component that reuses them and in the document. They live in `ngx-primer/internal` with a loader Component each and are added through the same style loader as the form Directives' styles. Button's ported `ButtonBase.module.css` (`button.css`), which IconButton reuses as in Primer React, and `VisuallyHidden.module.css`, which Spinner, CounterLabel, and Button use for screen-reader-only text, are ported once there. The behavior Button and IconButton share (inputs, data attributes, the loading state) is an internal base class next to them.

## Addendum: Select is a Component

Status: accepted (milestone 1, with Select).

`<select prSelect>` is a Component with an attribute selector, not a Directive. Primer React's `placeholder` renders an extra first `<option>`, and only a template can add it in a way that server rendering and hydration agree on (an element a Directive inserts with `Renderer2` would shift the app's own options during hydration). The template is that optional option followed by `<ng-content />` for the app's options and groups. Everything else follows the form Directives above: the styles come through the style loader (the shared text field styles first, then the Select's own, so its rules win), no `ControlValueAccessor` and no value model (Angular's own select accessors and Signal Forms' native binding still apply), and the Form Control contract through `PR_FORM_FIELD`.

The arrow, an `<svg>` next to the select in Primer React, is drawn in the select's background with `currentColor` gradients, since a Component cannot add an element next to its host and a `<select>` renders no pseudo-elements.
