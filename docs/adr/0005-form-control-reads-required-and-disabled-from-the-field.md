# The Form Control reads required and disabled from its Field

`<pr-form-control>` has no `required` and `disabled` inputs, unlike Primer React's `FormControl`. It reads both from its Field: the native `required` and `disabled` attributes and bindings, a required validator or disabled control of Reactive or Template-driven Forms, and Signal Forms' `required()` and `disabled()`. The Field reports them through the internal Field contract (`PR_FIELD`), and the Form Control's parts follow: the label shows the required marker, and the label, Caption, and Leading Visual show the disabled look. The form model stays the single source of truth, so the marker and the look can never disagree with what the form validates and whether the Field can be used.

This is a deliberate deviation from the Reference Implementation. In Primer React, `FormControl` passes `required` and `disabled` down to its input, because a React input has no form model of its own. In Angular, the form model owns that state; a second input on the Form Control would have to be kept in sync by hand. The docs page of the Form Control states the difference.

## Consequences

- A label's `requiredText` only changes the marker's text; it never shows the marker for a Field that is not required.
- A Field that is required only through a validator gets `aria-required="true"`, so screen readers announce it like a natively required one.
- A single Radio never shows the required marker: only its group can be required.

## Considered Options

- `required` and `disabled` inputs on the Form Control, passed down to the Field (as Primer React): familiar to Primer React users, but two sources of truth that drift apart as soon as a validator or a disabled form control changes the state.
- Both: inputs on the Form Control that win over the Field: the same drift, plus a precedence rule to document.
