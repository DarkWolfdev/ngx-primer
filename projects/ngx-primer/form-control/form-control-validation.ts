import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { loadStyles, PrInputValidationStyles } from 'ngx-primer/internal';
import { AlertFillIcon, CheckCircleFillIcon, PrOcticon } from 'ngx-primer/octicons';
import { FORM_CONTROL_PARTS } from './form-control-context';

/** The variant of a Validation Message. Matches `variant` on Primer React's `FormControl.Validation`. */
export type PrFormControlValidationVariant = 'error' | 'success';

/**
 * The Validation Message of a Form Control: whether the value is valid, and what is wrong with
 * it. It shows an Octicon and the message in the variant's color.
 *
 * The Form Control adds the message to the field's `aria-describedby` and passes the variant to
 * the field: `error` marks the field invalid (`aria-invalid="true"`) and gives it the error
 * border. Render it only while there is something to say, e.g. inside `@if`.
 *
 * @slot default - The message text.
 *
 * @example
 * @if (name.invalid && name.touched) {
 *   <pr-form-control-validation variant="error">Name cannot be empty</pr-form-control-validation>
 * }
 */
@Component({
  selector: 'pr-form-control-validation',
  imports: [PrOcticon],
  template: `
    <span aria-hidden="true" class="pr-InputValidation-ValidationIcon">
      <pr-octicon [icon]="icon()" [size]="12" />
    </span>
    <span class="pr-InputValidation-ValidationText" [id]="parts.validationMessageId"
      ><ng-content
    /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'pr-InputValidation',
    'data-component': 'FormControl.Validation',
    '[attr.data-validation-status]': 'variant()',
  },
})
export class PrFormControlValidation {
  /** Whether the message reports an error or a success. */
  readonly variant = input.required<PrFormControlValidationVariant>();

  protected readonly parts = inject(FORM_CONTROL_PARTS);

  protected readonly icon = computed(() =>
    this.variant() === 'error' ? AlertFillIcon : CheckCircleFillIcon,
  );

  constructor() {
    loadStyles(PrInputValidationStyles);
  }
}
