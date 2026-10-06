import { InjectionToken, type Signal } from '@angular/core';

/**
 * What the parts of a Form Control (Label, Caption, Validation Message, Leading Visual) read from
 * it. Provided by `PrFormControl`; not part of the public API.
 */
export interface PrFormControlParts {
  /** The id of the field, for the label's `for`. */
  readonly fieldId: Signal<string | null>;
  readonly captionId: string;
  readonly validationMessageId: string;
  /** Whether the field is required: the label then shows the required marker. */
  readonly required: Signal<boolean>;
  /** Whether the field is disabled: the parts then show the disabled look. */
  readonly disabled: Signal<boolean>;
  /** Whether the Form Control has a Caption. */
  readonly hasCaption: Signal<boolean>;
}

export const PR_FORM_CONTROL_PARTS = new InjectionToken<PrFormControlParts>('PrFormControlParts');
