import {
  type AfterContentChecked,
  booleanAttribute,
  Directive,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  loadStyles,
  PR_FORM_FIELD,
  PrCheckboxSharedStyles,
  PrFormFieldState,
} from 'ngx-primer/internal';
import { PrCheckboxStyles } from './checkbox-styles';

/**
 * The validation state of a Checkbox. Matches `validationStatus` on Primer React's `Checkbox`.
 */
export type PrCheckboxValidationStatus = 'error' | 'success';

/**
 * Turns a native `<input type="checkbox">` into a Primer Checkbox.
 *
 * The input stays a native checkbox: Space toggles it, a click on its label toggles it, and
 * `value`, `name`, `required`, `disabled`, and its events work as usual. Reactive Forms
 * (`formControlName`, `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms
 * (`[formField]` with a `boolean` field) bind its checked state directly through Angular's own
 * value accessors; no adapter is needed. Write `type="checkbox"` in the template: Angular's
 * checkbox value accessor, and this Directive, only match inputs that have it.
 *
 * Inside a `<pr-form-control>`, the Checkbox gets the horizontal layout (Checkbox before the
 * label), its id, and `aria-describedby` for the Caption. Its styles are added to the document
 * once, on the server as well as in the browser.
 *
 * @example
 * <pr-form-control>
 *   <input type="checkbox" prCheckbox [formControl]="subscribe" />
 *   <label prFormControlLabel>Subscribe to the newsletter</label>
 * </pr-form-control>
 */
@Directive({
  selector: 'input[type=checkbox][prCheckbox]',
  providers: [{ provide: PR_FORM_FIELD, useFactory: () => inject(PrCheckbox).prFormField }],
  host: {
    // `.pr-Checkbox-Input` is the box shared with Radio (`ngx-primer/internal`).
    class: 'pr-Checkbox-Input pr-Checkbox',
    'data-component': 'Checkbox',
    '[attr.id]': 'prFormField.id()',
    '[attr.aria-describedby]': 'prFormField.describedBy()',
    '[attr.aria-invalid]': 'prFormField.ariaInvalid()',
    '[attr.aria-required]': 'prFormField.ariaRequired()',
    // Browsers expose the `indeterminate` property as "mixed" already; the attribute makes it
    // explicit, as in Primer React. It is set only while the property is, so the two never
    // disagree (a native checkbox's checked state comes from `checked`).
    '[indeterminate]': 'mixed()',
    '[attr.aria-checked]': "mixed() ? 'mixed' : null",
    // The `required` and `disabled` inputs shadow the DOM properties, so bind them back.
    '[required]': 'required()',
    '[disabled]': 'prFormField.disabled()',
    '(change)': 'onChange()',
  },
})
export class PrCheckbox implements AfterContentChecked {
  /** The input's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * The native `required` attribute: the Checkbox must be checked. A Form Control around it shows
   * the required marker for it, and also for a `Validators.required` or `Validators.requiredTrue`
   * of a Reactive Forms control or Signal Forms' `required()`, which do not set the attribute (the
   * Checkbox then sets `aria-required`).
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The native `disabled` attribute. Disabling the bound form control or Signal Forms field works
   * too, and a Form Control around the Checkbox shows its disabled look for either.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /**
   * Shows the Checkbox as neither checked nor unchecked, e.g. for a "select all" Checkbox while
   * only some items are selected. Sets the native `indeterminate` property and
   * `aria-checked="mixed"`. The checked state the form binding holds stays as it is.
   *
   * Toggling the Checkbox ends the indeterminate state, as on any native checkbox, and emits
   * `indeterminateChange`: bind it two-way with `[(indeterminate)]`, or set it again from your
   * change handler. (Primer React keeps the Checkbox indeterminate until the prop changes.)
   */
  readonly indeterminate = input(false, { transform: booleanAttribute });

  /** Emits `false` when toggling the Checkbox ends its indeterminate state. */
  readonly indeterminateChange = output<boolean>();

  /**
   * Sets `aria-invalid="true"` for `error`. A single Checkbox has no validation look, as in Primer
   * React: explain the problem in text, e.g. in the Validation Message of a CheckboxGroup.
   */
  readonly validationStatus = input<PrCheckboxValidationStatus>();

  /** Internal: the Checkbox's side of the Form Control contract (`ngx-primer/internal`). */
  readonly prFormField = new PrFormFieldState('checkbox', this);

  /** The indeterminate state shown: the input's value until a toggle ends it. */
  protected readonly mixed = linkedSignal(() => this.indeterminate());

  private readonly element: HTMLInputElement = inject(ElementRef).nativeElement;

  constructor() {
    // The shared box first: the Checkbox's own rules must come later in the document.
    loadStyles(PrCheckboxSharedStyles);
    loadStyles(PrCheckboxStyles);
  }

  ngAfterContentChecked(): void {
    this.prFormField.check();
  }

  protected onChange(): void {
    // A click or Space clears the native `indeterminate` property before `change` fires.
    if (this.mixed() && !this.element.indeterminate) {
      this.mixed.set(false);
      this.indeterminateChange.emit(false);
    }
  }
}
