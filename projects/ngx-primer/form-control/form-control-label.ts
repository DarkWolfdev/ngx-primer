import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { PR_FORM_CONTROL_PARTS } from './form-control-context';

/**
 * The label of a Form Control, on a native `<label>`. Its text is the field's accessible name.
 *
 * The Form Control points its `for` at the field. While the field is required, the label shows
 * the required marker after its text (`*` by default).
 *
 * angular-eslint's `label-has-associated-control` rule cannot see that the Form Control sets
 * `for`, so it reports these labels; disable it for them.
 *
 * @slot default - The label text.
 *
 * @example
 * <pr-form-control>
 *   <label prFormControlLabel>Name</label>
 *   <input prTextInput />
 * </pr-form-control>
 */
@Component({
  selector: 'label[prFormControlLabel]',
  template: `
    <span [class.pr-InputLabel-RequiredText]="showRequiredText()">
      <span><ng-content /></span>
      @if (showRequiredText()) {
        <span [attr.aria-hidden]="requiredIndicator() ? null : 'true'">{{
          requiredText() ?? '*'
        }}</span>
      }
    </span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-InputLabel',
    'data-component': 'FormControl.Label',
    '[attr.for]': 'parts.fieldId()',
    '[attr.data-control-disabled]': "parts.disabled() ? '' : null",
    '[attr.data-visually-hidden]': "visuallyHidden() ? '' : null",
  },
})
export class PrFormControlLabel {
  /**
   * Hides the label visually. Screen readers still read it as the field's name. Use it only
   * where the field's purpose is clear without a visible label.
   */
  readonly visuallyHidden = input(false, { transform: booleanAttribute });

  /**
   * The text of the required marker, shown while the field is required. Without it, the marker
   * is `*`. It only changes the text: whether the field is required comes from the field itself
   * (unlike Primer React, where `requiredText` alone shows the marker).
   */
  readonly requiredText = input<string>();

  /**
   * Whether screen readers read the required marker as part of the label. Set it to `false` when
   * the field announces its required state anyway (it does: the native `required` attribute or
   * `aria-required`).
   */
  readonly requiredIndicator = input(true, { transform: booleanAttribute });

  protected readonly parts = inject(PR_FORM_CONTROL_PARTS);

  /** The Field is the single source of truth for "required". */
  protected readonly showRequiredText = computed(() => this.parts.required());
}
