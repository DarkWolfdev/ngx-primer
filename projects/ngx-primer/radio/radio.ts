import {
  type AfterContentChecked,
  booleanAttribute,
  Directive,
  inject,
  input,
} from '@angular/core';
import {
  loadStyles,
  PR_FORM_FIELD,
  PrCheckboxSharedStyles,
  PrFormFieldState,
} from 'ngx-primer/internal';
import { PrRadioStyles } from './radio-styles';

/**
 * Turns a native `<input type="radio">` into a Primer Radio.
 *
 * The input stays a native radio: radios with the same `name` form a group with a single tab
 * stop, the arrow keys move the selection, Space selects the focused radio, and `value`,
 * `required`, `disabled`, and its events work as usual. Reactive Forms (`formControlName`,
 * `[formControl]`), Template-driven Forms (`ngModel`), and Signal Forms (`[formField]`) bind it
 * directly through Angular's own value accessors: bind every radio of a group to the same form
 * control or field and give each its own `value`. Write `type="radio"` in the template: Angular's
 * radio value accessor, and this Directive, only match inputs that have it.
 *
 * Give the radios of a group the same `name`: browsers group radios by it (one tab stop, arrow
 * keys). Signal Forms set it themselves; with `formControlName`, use the same value. Label the
 * group too, e.g. with a `<fieldset>` and `<legend>`.
 *
 * Inside a `<pr-form-control>`, the Radio gets the horizontal layout (Radio before the label),
 * its id, and `aria-describedby` for the Caption. The Form Control never shows a required marker
 * for a single Radio: only a group can be required. Its styles are added to the document once,
 * on the server as well as in the browser.
 *
 * @example
 * <pr-form-control>
 *   <input type="radio" prRadio name="visibility" value="public" [formControl]="visibility" />
 *   <label prFormControlLabel>Public</label>
 * </pr-form-control>
 * <pr-form-control>
 *   <input type="radio" prRadio name="visibility" value="private" [formControl]="visibility" />
 *   <label prFormControlLabel>Private</label>
 * </pr-form-control>
 */
@Directive({
  selector: 'input[type=radio][prRadio]',
  providers: [{ provide: PR_FORM_FIELD, useFactory: () => inject(PrRadio).prFormField }],
  host: {
    // `.pr-Checkbox-Input` is the box shared with Checkbox (`ngx-primer/internal`).
    class: 'pr-Checkbox-Input pr-Radio',
    'data-component': 'Radio',
    '[attr.id]': 'prFormField.id()',
    '[attr.aria-describedby]': 'prFormField.describedBy()',
    // No `aria-checked`: the native checked state is exposed already. (Primer React sets it from
    // the `checked` prop, which leaves it at "false" for a radio checked by the user.)
    // The `required` and `disabled` inputs shadow the DOM properties, so bind them back.
    '[required]': 'required()',
    '[disabled]': 'prFormField.disabled()',
  },
})
export class PrRadio implements AfterContentChecked {
  /** The input's id. Inside a Form Control, it defaults to one the Form Control generates. */
  readonly id = input<string>();

  /**
   * The native `required` attribute: one radio of the group must be selected. Set it on every
   * radio of the group. A Form Control shows no required marker for a single Radio.
   */
  readonly required = input(false, { transform: booleanAttribute });

  /**
   * The native `disabled` attribute. Disabling the bound form control or Signal Forms field works
   * too, and a Form Control around the Radio shows its disabled look for either.
   */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Internal: the Radio's side of the Form Control contract (`ngx-primer/internal`). */
  readonly prFormField = new PrFormFieldState('radio', this);

  constructor() {
    // The shared box first: the Radio's own rules must come later in the document.
    loadStyles(PrCheckboxSharedStyles);
    loadStyles(PrRadioStyles);
  }

  ngAfterContentChecked(): void {
    this.prFormField.check();
  }
}
