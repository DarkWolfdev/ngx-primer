# Components on native elements via attribute selectors

Where Primer React wraps a native element (`<Button>`, `<TextInput>`, `<Link>`), our Component is applied directly to the native element: `<button prButton variant="primary">` instead of `<pr-button>`. This keeps native semantics, focus, form behavior, and every native attribute without having to forward them. Because attribute *directives* cannot carry styles in Angular, these are components with attribute selectors (as Angular Material does with `button[mat-button]`), using `ViewEncapsulation.None`, stable prefixed classes (`.pr-Button`), and Variant/Size as data attributes, mirroring Primer React. Element selectors (`<pr-banner>`) are used only where no native counterpart exists.

## Considered Options

- Wrapper components as in Primer React (`<pr-button>`): closer to the Reference Implementation, but attributes, ARIA, and form behavior must be forwarded, and the DOM gains an extra host element.
- Headless + styled (like Angular CDK or spartan): a significantly larger and different project.
